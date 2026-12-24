// The two ways we work with a restaurant's POS. Shown on the home page and every offer page.
const WAYS = [
  {
    name: "If your POS can connect",
    text: "We connect QR ordering to the POS you already have.",
    items: [
      "You keep your POS and your billing",
      "Table orders go into your POS, so nobody types them again",
      "The kitchen sees every order straight away",
      "Your old records stay where they are",
    ],
  },
  {
    name: "If your POS cannot connect",
    text: "We give you a new POS and move your old data into it.",
    items: [
      "Your menu, categories and prices",
      "Your past sales and bills",
      "Your customer and stock records",
      "QR ordering already connected",
      "You check the data with us before you switch",
    ],
    note: "We move all the data that can be taken out of your old POS.",
  },
];

export function Pos({ name }: { name?: string }) {
  return (
    <section id="pos">
      <h2>Works with your POS, or comes with a new one</h2>
      <p>
        First we check {name || "the POS you use now"}. Then we tell you which of
        these two fits your restaurant.
      </p>
      <div className="ways">
        {WAYS.map((w) => (
          <article key={w.name}>
            <h3>{w.name}</h3>
            <p>{w.text}</p>
            <ul>
              {w.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            {w.note && <p>{w.note}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}
