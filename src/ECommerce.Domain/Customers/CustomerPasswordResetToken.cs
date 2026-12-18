using ECommerce.Core.Domain;

namespace ECommerce.Customers;

public class CustomerPasswordResetToken : AggregateRoot<int>
{
    public int CustomerId { get; private set; }

    public string TokenHash { get; private set; } = null!;

    public DateTime ExpiresAt { get; private set; }

    public DateTime? UsedAt { get; private set; }

    public static CustomerPasswordResetToken Create(int customerId, string tokenHash, DateTime expiresAt) =>
        new() { CustomerId = customerId, TokenHash = tokenHash, ExpiresAt = expiresAt };

    public bool IsUsable(DateTime now) => UsedAt is null && ExpiresAt > now;

    public void MarkUsed(DateTime now) => UsedAt ??= now;
}
