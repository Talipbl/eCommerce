using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace ECommerce.Application.Common.Email;

public sealed class LogEmailSender(ILogger<LogEmailSender> logger) : IEmailSender
{
    public Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default)
    {
        logger.LogInformation("E-posta (Log/No-Op) | Alıcı: {To} | Konu: {Subject} | İçerik: {Body}",
            message.To, message.Subject, message.PlainTextBody ?? message.HtmlBody);
        return Task.CompletedTask;
    }
}

public sealed class SmtpEmailSender(IOptions<EmailOptions> options, ILogger<SmtpEmailSender> logger) : IEmailSender
{
    private readonly EmailOptions _options = options.Value;

    public async Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default)
    {
        if (!string.Equals(_options.Provider, "Smtp", StringComparison.OrdinalIgnoreCase)
            || string.IsNullOrWhiteSpace(_options.Smtp.Host))
        {
            logger.LogInformation("E-posta (Log/No-Op) | Alıcı: {To} | Konu: {Subject} | İçerik: {Body}",
                message.To, message.Subject, message.PlainTextBody ?? message.HtmlBody);
            return;
        }

        using var mail = new MailMessage
        {
            From = new MailAddress(_options.FromAddress, _options.FromName),
            Subject = message.Subject,
            Body = message.HtmlBody,
            IsBodyHtml = true
        };
        mail.To.Add(message.To);

        using var client = new SmtpClient(_options.Smtp.Host, _options.Smtp.Port)
        {
            EnableSsl = _options.Smtp.UseSsl
        };

        if (!string.IsNullOrWhiteSpace(_options.Smtp.UserName))
            client.Credentials = new NetworkCredential(_options.Smtp.UserName, _options.Smtp.Password);

        await client.SendMailAsync(mail, cancellationToken);
    }
}
