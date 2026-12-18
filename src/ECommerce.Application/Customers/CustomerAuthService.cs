using ECommerce.Application.Auth;
using ECommerce.Application.Common;
using ECommerce.Application.Common.Email;
using ECommerce.Core.Persistence;
using ECommerce.Customers;
using MapsterMapper;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using System.Linq.Expressions;
using System.Net;

namespace ECommerce.Application.Customers;

public class CustomerAuthService(
    IRepository<Customer> customers,
    IRepository<CustomerRefreshToken> refreshTokens,
    IRepository<CustomerPasswordResetToken> passwordResetTokens,
    IUnitOfWork unitOfWork,
    IPasswordHasher<Customer> passwordHasher,
    ITokenService tokenService,
    IOptions<AuthOptions> options,
    IOptions<EmailOptions> emailOptions,
    IEmailSender emailSender,
    TimeProvider clock,
    IMapper mapper)
    : AccountAuthService<Customer, CustomerRefreshToken>(customers, refreshTokens, unitOfWork, passwordHasher, tokenService, options, clock), ICustomerAuthService
{
    public async Task<Result<AuthTokens>> RegisterAsync(RegisterCustomerRequest request, CancellationToken cancellationToken = default)
    {
        var email = Customer.NormalizeEmail(request.Email);
        if (await Accounts.AnyAsync(c => c.Email == email, cancellationToken))
            return Result<AuthTokens>.Conflict("Bu e-posta adresiyle kayıtlı bir hesap var.");

        var customer = Customer.Register(email, request.FirstName, request.LastName, request.Phone);
        customer.PasswordHash = HashPassword(customer, request.Password);
        customer.RegisterSuccessfulLogin(Now);
        Accounts.Add(customer);
        await UnitOfWork.SaveChangesAsync(cancellationToken);

        // Kayıt sonrası otomatik giriş; token için müşterinin Id'si gerektiğinden ikinci kayıt yapılır.
        var tokens = IssueTokens(customer, Now);
        await UnitOfWork.SaveChangesAsync(cancellationToken);
        return Result<AuthTokens>.Success(tokens);
    }

    public async Task RequestPasswordResetAsync(ForgotPasswordRequest request, CancellationToken cancellationToken = default)
    {
        var email = Customer.NormalizeEmail(request.Email);
        var customer = await Accounts.FirstOrDefaultAsync(c => c.Email == email, cancellationToken);
        if (customer is null || !customer.IsActive)
            return;

        var now = Now;
        foreach (var existing in await passwordResetTokens.ListAsync(t => t.CustomerId == customer.Id && t.UsedAt == null, cancellationToken))
            existing.MarkUsed(now);

        var rawToken = TokenService.CreateRefreshToken();
        var tokenHash = TokenService.HashRefreshToken(rawToken);
        var expiresAt = now.AddMinutes(Options.PasswordResetTokenMinutes);

        passwordResetTokens.Add(CustomerPasswordResetToken.Create(customer.Id, tokenHash, expiresAt));
        await UnitOfWork.SaveChangesAsync(cancellationToken);

        var baseUrl = emailOptions.Value.StorefrontBaseUrl.TrimEnd('/');
        var resetUrl = $"{baseUrl}/sifre-sifirla?token={Uri.EscapeDataString(rawToken)}";
        var encodedUrl = WebUtility.HtmlEncode(resetUrl);

        var htmlBody = $"""
            <p>Merhaba {WebUtility.HtmlEncode(customer.FirstName)},</p>
            <p>Parolanızı sıfırlamak için aşağıdaki bağlantıya tıklayın (bağlantı {Options.PasswordResetTokenMinutes} dakika geçerlidir):</p>
            <p><a href="{encodedUrl}">{encodedUrl}</a></p>
            <p>Bu isteği siz yapmadıysanız bu e-postayı görmezden gelebilirsiniz.</p>
            """;

        var plainTextBody = $"Merhaba {customer.FirstName},\n\nParolanızı sıfırlamak için bağlantı ({Options.PasswordResetTokenMinutes} dk geçerli):\n{resetUrl}\n";

        await emailSender.SendAsync(new EmailMessage(customer.Email, "Şifre Sıfırlama Talebi", htmlBody, plainTextBody), cancellationToken);
    }

    public async Task<Result<bool>> ResetPasswordAsync(ResetPasswordRequest request, CancellationToken cancellationToken = default)
    {
        var tokenHash = TokenService.HashRefreshToken(request.Token);
        var stored = await passwordResetTokens.FirstOrDefaultAsync(t => t.TokenHash == tokenHash, cancellationToken);
        var now = Now;

        if (stored is null || !stored.IsUsable(now))
            return Result<bool>.Invalid("Şifre sıfırlama bağlantısı geçersiz veya süresi dolmuş.");

        var customer = await Accounts.GetByIdAsync(stored.CustomerId, cancellationToken);
        if (customer is null || !customer.IsActive)
            return Result<bool>.Invalid("Şifre sıfırlama bağlantısı geçersiz veya süresi dolmuş.");

        customer.PasswordHash = HashPassword(customer, request.NewPassword);
        customer.RegisterSuccessfulLogin(now);
        stored.MarkUsed(now);
        await RevokeAllAsync(customer.Id, now, cancellationToken);
        await UnitOfWork.SaveChangesAsync(cancellationToken);

        return Result<bool>.Success(true);
    }

    public async Task<CustomerProfileDto?> GetProfileAsync(int customerId, CancellationToken cancellationToken = default)
    {
        var customer = await Accounts.GetByIdAsync(customerId, cancellationToken);
        return customer is null ? null : mapper.Map<CustomerProfileDto>(customer);
    }

    public async Task<Result<CustomerProfileDto>> UpdateProfileAsync(int customerId, UpdateCustomerProfileRequest request, CancellationToken cancellationToken = default)
    {
        var customer = await Accounts.GetByIdAsync(customerId, cancellationToken);
        if (customer is null)
            return Result<CustomerProfileDto>.NotFound("Müşteri bulunamadı.");

        customer.UpdateProfile(request.FirstName, request.LastName, request.Phone);
        await UnitOfWork.SaveChangesAsync(cancellationToken);
        return Result<CustomerProfileDto>.Success(mapper.Map<CustomerProfileDto>(customer));
    }

    protected override Expression<Func<Customer, bool>> LoginEquals(string login)
    {
        var email = Customer.NormalizeEmail(login);
        return c => c.Email == email;
    }

    protected override Expression<Func<CustomerRefreshToken, bool>> TokenHashEquals(string tokenHash) => t => t.TokenHash == tokenHash;

    protected override Expression<Func<CustomerRefreshToken, bool>> ActiveTokensOf(int accountId) => t => t.CustomerId == accountId && t.RevokedAt == null;
}
