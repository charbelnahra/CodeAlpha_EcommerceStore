const stages = [
  {
    status: "PENDING",
    title: "Order Placed",
    description: "Your order has been successfully received.",
  },
  {
    status: "PAID",
    title: "Payment Confirmed",
    description: "Your payment has been confirmed.",
  },
  {
    status: "SHIPPED",
    title: "Shipped",
    description: "Your order is on its way.",
  },
  {
    status: "DELIVERED",
    title: "Delivered",
    description: "Your order has been delivered.",
  },
];

export default function OrderTracking({
  status,
  paymentMethod,
  paymentStatus,
}) {
  const isCOD = paymentMethod === "CASH_ON_DELIVERY";

  const trackingStages = isCOD
    ? [
        stages[0],
        {
          status: "PAID",
          title: "Order Confirmed",
          description: "Your order has been confirmed and is being prepared.",
        },
        stages[2],
        {
          status: "DELIVERED",
          title: "Delivered & Payment Collected",
          description: "Your order has been delivered and payment collected.",
        },
      ]
    : stages;

  const currentIndex =
    status === "DELIVERED"
      ? 3
      : status === "SHIPPED"
        ? 2
        : status === "PAID"
          ? 1
          : status === "PENDING"
            ? 0
            : -1;

  if (status === "CANCELLED") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="font-semibold text-red-700">Order Cancelled</p>
        <p className="mt-1 text-sm text-red-600">
          This order has been cancelled.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#EAE5DC] bg-white p-6">
      <h3 className="mb-7 text-lg font-semibold text-[#292929]">
        Order Tracking
      </h3>

      <div className="space-y-7">
        {trackingStages.map((stage, index) => {
          const completed = index <= currentIndex;
          const current = index === currentIndex;

          return (
            <div key={stage.status} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                    completed
                      ? "bg-[#B18A4B] text-white"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {completed ? "✓" : index + 1}
                </div>

                {index !== trackingStages.length - 1 && (
                  <div
                    className={`mt-2 h-10 w-0.5 ${
                      index < currentIndex ? "bg-[#B18A4B]" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>

              <div className="pt-1">
                <p
                  className={`font-semibold ${
                    completed ? "text-[#292929]" : "text-gray-400"
                  }`}
                >
                  {stage.title}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {stage.description}
                </p>

                {current && (
                  <span className="mt-2 inline-block rounded-full bg-[#EEE8DD] px-3 py-1 text-xs font-medium text-[#8F754F]">
                    Current Status
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isCOD && (
        <div className="mt-6 rounded-xl bg-[#F8F6F1] p-4">
          <p className="text-sm font-semibold text-[#292929]">
            Cash on Delivery
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {paymentStatus === "SUCCEEDED"
              ? "Payment has been collected successfully."
              : "Please pay when your order is delivered."}
          </p>
        </div>
      )}
    </div>
  );
}
