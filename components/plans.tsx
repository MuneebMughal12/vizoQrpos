import { money } from "../lib/types";

// Change prices and plan details here. The home page and every offer page use this list.
const PLANS = [
  {
    name: "Monthly",
    price: 7000,
    per: "per month",
    text: "For a restaurant with one branch.",
    items: [
      "1 Owner account",
      "1 Manager account",
      "1 Cashier account",
      "1 Kitchen account",
      "1 Waiter account",
      "A separate QR code for every table",
      "Live orders from table to kitchen",
      "Website hosting, with orders and menu stored online",
      "Menu and price changes",
      "Phone support",
    ],
  },
  {
    name: "Monthly, multiple branches",
    price: 12000,
    per: "per month",
    text: "For a restaurant with different branches.",
    items: [
      "Everything in the Monthly plan",
      "Different branches under one restaurant name",
      "Separate tables and QR codes for each branch",
      "Separate orders for each branch",
      "Owner, manager, cashier, kitchen and waiter accounts for each branch",
    ],
  },
  {
    name: "One-time",
    price: 95000,
    per: "one time",
    text: "You own the full software. No monthly payment to us.",
    items: [
      "Full ownership of the software",
      "System setup under your restaurant's name",
      "Full menu entry with prices",
      "QR code design and printing for every table",
      "Kitchen screen setup",
      "Staff training",
      "Our team present on the first day",
    ],
    extra: [
      "Your own domain name, used in your QR codes",
      "Website hosting and online database",
    ],
  },
];

export function Plans() {
  return (
    <section id="pricing">
      <h2>Pricing</h2>
      <div className="plans">
        {PLANS.map((p) => (
          <article key={p.name}>
            <h3>{p.name}</h3>
            <p className="fee">
              <b>{money(p.price)}</b> {p.per}
            </p>
            <p>{p.text}</p>
            <ul>
              {p.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            {p.extra && (
              <>
                <h4>You pay these separately, to the provider</h4>
                <ul>
                  {p.extra.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
