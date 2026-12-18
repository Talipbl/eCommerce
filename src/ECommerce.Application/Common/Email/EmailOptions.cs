namespace ECommerce.Application.Common.Email;

public class EmailOptions
{
    public const string SectionName = "Email";

    public string Provider { get; set; } = "Log";
    public string FromAddress { get; set; } = "noreply@localhost";
    public string FromName { get; set; } = "E-Ticaret";
    public string StorefrontBaseUrl { get; set; } = "http://localhost:3000";
    public SmtpOptions Smtp { get; set; } = new();
}

public class SmtpOptions
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 587;
    public bool UseSsl { get; set; } = true;
    public string UserName { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}
