namespace ECommerce.Application.Common.Email;

public record EmailMessage(string To, string Subject, string HtmlBody, string? PlainTextBody = null);

public interface IEmailSender
{
    Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default);
}
