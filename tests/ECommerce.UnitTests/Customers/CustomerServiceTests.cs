using ECommerce.Application.Auth;
using ECommerce.Application.Common;
using ECommerce.Application.Common.Email;
using ECommerce.Application.Customers;
using ECommerce.Customers;
using ECommerce.Persistence;
using ECommerce.UnitTests.Auth;
using ECommerce.UnitTests.Common;
using ECommerce.UnitTests.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;
using System.Web;

namespace ECommerce.UnitTests.Customers;

public sealed class CustomerServiceTests : IAsyncDisposable
{
    private readonly FakeTimeProvider _clock = new(new DateTimeOffset(2026, 11, 7, 10, 0, 0, TimeSpan.Zero));
    private readonly ECommerceContext _context;
    private readonly FakeEmailSender _emailSender = new();
    private readonly CustomerAuthService _auth;
    private readonly CustomerAddressService _addresses;
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    public CustomerServiceTests()
    {
        _context = PersistenceTestContext.Create(_clock);
        var customers = new EfRepository<Customer>(_context);
        _auth = new CustomerAuthService(
            customers,
            new EfRepository<CustomerRefreshToken>(_context),
            new EfRepository<CustomerPasswordResetToken>(_context),
            _context,
            new PasswordHasher<Customer>(),
            new JwtTokenService(Options.Create(AuthTestHarness.Jwt)),
            Options.Create(AuthTestHarness.Auth),
            Options.Create(new EmailOptions { StorefrontBaseUrl = "https://magaza.test" }),
            _emailSender,
            _clock,
            TestMapper.Instance);
        _addresses = new CustomerAddressService(customers, _context, TestMapper.Instance);
    }

    private static RegisterCustomerRequest Registration(string email = "ali@example.com") =>
        new(email, "Musteri-Parola1", "Ali", "Veli", "05551112233");

    [Fact]
    public async Task Register_creates_customer_and_signs_in()
    {
        var result = await _auth.RegisterAsync(Registration(), Ct);

        result.Value!.AccessToken.ShouldNotBeNullOrWhiteSpace();
        var customer = await _context.Customers.SingleAsync(Ct);
        customer.Email.ShouldBe("ali@example.com");
        customer.PasswordHash.ShouldNotBe("Musteri-Parola1");
        (await _context.CustomerRefreshTokens.CountAsync(Ct)).ShouldBe(1);
    }

    [Fact]
    public async Task Email_must_be_unique_case_insensitively()
    {
        await _auth.RegisterAsync(Registration(), Ct);

        var duplicate = await _auth.RegisterAsync(Registration("ALI@example.com"), Ct);

        duplicate.Error!.Kind.ShouldBe(ErrorKind.Conflict);
    }

    [Fact]
    public async Task Registered_customer_can_login_with_any_email_case()
    {
        await _auth.RegisterAsync(Registration(), Ct);

        var login = await _auth.LoginAsync(new LoginRequest("Ali@Example.com", "Musteri-Parola1"), Ct);

        login.Succeeded.ShouldBeTrue();
    }

    [Fact]
    public async Task Forgot_password_stores_hashed_token_and_sends_reset_link()
    {
        await _auth.RegisterAsync(Registration(), Ct);

        await _auth.RequestPasswordResetAsync(new ForgotPasswordRequest("ALI@example.com"), Ct);

        _emailSender.Sent.Count.ShouldBe(1);
        _emailSender.Sent[0].To.ShouldBe("ali@example.com");
        var rawToken = ExtractToken(_emailSender.Sent[0]);
        rawToken.ShouldNotBeNullOrWhiteSpace();

        var stored = await _context.CustomerPasswordResetTokens.SingleAsync(Ct);
        stored.TokenHash.ShouldNotBe(rawToken);
        stored.TokenHash.Length.ShouldBe(64);
        stored.UsedAt.ShouldBeNull();
    }

    [Fact]
    public async Task Forgot_password_for_unknown_email_does_not_send_or_throw()
    {
        await _auth.RequestPasswordResetAsync(new ForgotPasswordRequest("yok@example.com"), Ct);

        _emailSender.Sent.ShouldBeEmpty();
        (await _context.CustomerPasswordResetTokens.CountAsync(Ct)).ShouldBe(0);
    }

    [Fact]
    public async Task Reset_password_updates_password_revokes_refresh_tokens_and_is_single_use()
    {
        var registered = await _auth.RegisterAsync(Registration(), Ct);
        await _auth.RequestPasswordResetAsync(new ForgotPasswordRequest("ali@example.com"), Ct);
        var rawToken = ExtractToken(_emailSender.Sent.Single());

        var reset = await _auth.ResetPasswordAsync(new ResetPasswordRequest(rawToken, "YeniParola99"), Ct);

        reset.Succeeded.ShouldBeTrue();
        (await _auth.LoginAsync(new LoginRequest("ali@example.com", "Musteri-Parola1"), Ct)).Succeeded.ShouldBeFalse();
        (await _auth.LoginAsync(new LoginRequest("ali@example.com", "YeniParola99"), Ct)).Succeeded.ShouldBeTrue();
        (await _auth.RefreshAsync(registered.Value!.RefreshToken, Ct)).Succeeded.ShouldBeFalse();

        // Aynı token ikinci kez kullanılamaz.
        var reuse = await _auth.ResetPasswordAsync(new ResetPasswordRequest(rawToken, "BaskaParola99"), Ct);
        reuse.Error!.Kind.ShouldBe(ErrorKind.Validation);
    }

    [Fact]
    public async Task Reset_password_rejects_expired_or_invalid_token()
    {
        await _auth.RegisterAsync(Registration(), Ct);
        await _auth.RequestPasswordResetAsync(new ForgotPasswordRequest("ali@example.com"), Ct);
        var rawToken = ExtractToken(_emailSender.Sent.Single());

        _clock.Advance(TimeSpan.FromMinutes(31));

        var expired = await _auth.ResetPasswordAsync(new ResetPasswordRequest(rawToken, "YeniParola99"), Ct);
        expired.Error!.Kind.ShouldBe(ErrorKind.Validation);

        var invalid = await _auth.ResetPasswordAsync(new ResetPasswordRequest("gecersiz-token", "YeniParola99"), Ct);
        invalid.Error!.Kind.ShouldBe(ErrorKind.Validation);
    }

    [Fact]
    public async Task Profile_and_addresses_are_managed()
    {
        await _auth.RegisterAsync(Registration(), Ct);
        var customerId = (await _context.Customers.SingleAsync(Ct)).Id;

        var home = (await _addresses.AddAsync(customerId, AddressRequest("Ev"), Ct)).Value!;
        var work = (await _addresses.AddAsync(customerId, AddressRequest("İş"), Ct)).Value!;
        await _addresses.SetDefaultAsync(customerId, work.Id, Ct);
        var list = await _addresses.ListAsync(customerId, Ct);

        home.IsDefault.ShouldBeTrue();
        list.Single(a => a.IsDefault).Title.ShouldBe("İş");

        var updated = await _auth.UpdateProfileAsync(customerId, new UpdateCustomerProfileRequest("Ayşe", "Veli", null), Ct);
        updated.Value!.FirstName.ShouldBe("Ayşe");
    }

    [Fact]
    public async Task Address_of_another_customer_is_not_found()
    {
        await _auth.RegisterAsync(Registration(), Ct);
        await _auth.RegisterAsync(Registration("diger@example.com"), Ct);
        var ids = await _context.Customers.OrderBy(c => c.Id).Select(c => c.Id).ToListAsync(Ct);
        var address = (await _addresses.AddAsync(ids[0], AddressRequest("Ev"), Ct)).Value!;

        var result = await _addresses.DeleteAsync(ids[1], address.Id, Ct);

        result.Error!.Kind.ShouldBe(ErrorKind.NotFound);
    }

    private static string ExtractToken(EmailMessage email)
    {
        var body = email.PlainTextBody ?? email.HtmlBody;
        var idx = body.IndexOf("token=", StringComparison.Ordinal);
        idx.ShouldBeGreaterThanOrEqualTo(0);
        var raw = body[(idx + "token=".Length)..].Split(['\r', '\n', ' ', '"', '<'], StringSplitOptions.RemoveEmptyEntries)[0];
        return HttpUtility.UrlDecode(raw);
    }

    private static SaveAddressRequest AddressRequest(string title) =>
        new(title, "Ali Veli", "05551112233", "İstanbul", "Kadıköy", "Moda Cd. No:1", "34710");

    public ValueTask DisposeAsync() => _context.DisposeAsync();

    private sealed class FakeEmailSender : IEmailSender
    {
        public List<EmailMessage> Sent { get; } = [];

        public Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default)
        {
            Sent.Add(message);
            return Task.CompletedTask;
        }
    }
}
