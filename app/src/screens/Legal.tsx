const REPO = "https://github.com/connthi/pokefut";
const ISSUES = `${REPO}/issues/new?title=Content%20removal%20request`;
export type LegalSection = "about" | "terms" | "privacy" | "removal";
const TABS: [LegalSection, string][] = [["about", "About & Credits"], ["terms", "Terms & Disclaimer"], ["privacy", "Privacy"], ["removal", "Content Removal"]];
const UPDATED = "December 1, 2026";

export default function Legal({ section }: { section: LegalSection }) {
  return (
    <div className="guide legal">
      <h1>{TABS.find((t) => t[0] === section)![1]}</h1>
      <div className="filters">
        {TABS.map(([id, label]) => <a key={id} href={`#/${id}`} className={`chip ${id === section ? "on" : ""}`}>{label}</a>)}
      </div>
      <p className="muted" style={{ fontSize: 12.5 }}>Last updated {UPDATED}</p>

      {section === "about" && (
        <>
          <p>PokeFUT is a free, unofficial, non-profit fan project that reimagines the original 151 Pokémon as FIFA 16–20 Ultimate Team–style player cards: squad building, chemistry, drafts, and matches. It has no ads, purchases, or donations.</p>
          <h2>Not affiliated</h2>
          <p>PokeFUT is not affiliated with, sponsored by, or endorsed by Nintendo, The Pokémon Company, Game Freak, Creatures Inc., or Electronic Arts. Pokémon and Pokémon character names are trademarks of Nintendo, Creatures Inc., and Game Freak. FIFA and FIFA Ultimate Team (FUT) are trademarks of their respective owners. All trademarks and artwork belong to their owners and are used here for non-commercial fan purposes only.</p>
          <h2>Credits</h2>
          <table><tbody>
            <tr><th>Pokémon data</th><td>Base stats, types, sizes, habitats, and encounter locations from <a href="https://pokeapi.co" target="_blank" rel="noreferrer">PokéAPI</a>.</td></tr>
            <tr><th>Sprites & artwork</th><td>Served from the <a href="https://github.com/PokeAPI/sprites" target="_blank" rel="noreferrer">PokeAPI/sprites</a> collection: game sprites and official artwork © Nintendo / Creatures Inc. / Game Freak; animated sprites originate from Pokémon Showdown.</td></tr>
            <tr><th>Fonts</th><td>Barlow Condensed and Inter (SIL Open Font License), via Google Fonts.</td></tr>
            <tr><th>Inspiration</th><td>The Pokémon All-22 football builder and FIFA Ultimate Team.</td></tr>
            <tr><th>Source</th><td><a href={REPO} target="_blank" rel="noreferrer">github.com/connthi/pokefut</a></td></tr>
          </tbody></table>
        </>
      )}

      {section === "terms" && (
        <>
          <p>By using PokeFUT you agree to the following.</p>
          <h2>Free fan project</h2>
          <p>PokeFUT is provided free of charge for personal, non-commercial entertainment. There is nothing to buy: coins, packs, and cards are earned in-game only and have no real-world value. Please don't sell, trade for money, or commercially redistribute anything from the game.</p>
          <h2>No warranty</h2>
          <p>The game is provided "as is", without warranties of any kind. Ratings, chemistry, and match results are fan-made simulations, not official data. Features may change or be removed at any time, and saved progress may be lost (for example, if you clear your browser data).</p>
          <h2>Intellectual property</h2>
          <p>Pokémon names, sprites, and artwork belong to their rights holders (see About & Credits). The game's original code and design are the project's own. If you are a rights holder and want material removed, see Content Removal; requests will be honoured promptly.</p>
          <h2>Acceptable use</h2>
          <p>Don't use the site to harass others, abuse shared links, or interfere with the site's operation.</p>
        </>
      )}

      {section === "privacy" && (
        <>
          <p><b>Short version: PokeFUT has no accounts, collects no personal information, and sets no tracking cookies.</b></p>
          <h2>Your saves stay on your device</h2>
          <p>Your squad, records, badges, Daily SBC progress, and settings are stored in your own browser (localStorage). They are never sent to us. Clearing your browser data deletes them, and they don't sync between devices.</p>
          <h2>Shared squad links</h2>
          <p>"Copy link" puts your squad (formation, coach, card names, and squad name) into the link itself. Anyone you send it to can see that squad. Don't put personal information in your squad name.</p>
          <h2>Third parties</h2>
          <table><tbody>
            <tr><th>Hosting</th><td>The site is hosted on GitHub Pages. GitHub may log technical data such as IP addresses to operate and secure its service; see the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noreferrer">GitHub Privacy Statement</a>.</td></tr>
            <tr><th>Fonts</th><td>Fonts load from Google Fonts, which receives your IP address when serving them; see the <a href="https://developers.google.com/fonts/faq/privacy" target="_blank" rel="noreferrer">Google Fonts privacy FAQ</a>.</td></tr>
            <tr><th>Analytics</th><td>None. PokeFUT does not use analytics or advertising trackers.</td></tr>
          </tbody></table>
          <h2>Children</h2>
          <p>PokeFUT doesn't knowingly collect personal information from anyone, including children, because it doesn't collect personal information at all.</p>
          <h2>Changes & contact</h2>
          <p>If this policy changes, the date above will be updated. Questions can be raised via the project's <a href={`${REPO}/issues`} target="_blank" rel="noreferrer">GitHub Issues</a>.</p>
        </>
      )}

      {section === "removal" && (
        <>
          <p>PokeFUT respects the rights of creators and rights holders. If you own content that appears in this fan project and want it removed or changed, please get in touch and it will be handled promptly, normally by removing the material.</p>
          <h2>How to send a request</h2>
          <ol>
            <li>Open a request on GitHub: <a href={ISSUES} target="_blank" rel="noreferrer">submit a content removal request</a> (a free GitHub account is required).</li>
            <li>Describe the content (for example, which Pokémon, sprite set, or page) and where it appears.</li>
            <li>Say who you are or whom you represent. You don't need to post private contact details publicly; say in the request if you'd prefer to be contacted privately.</li>
          </ol>
          <p className="muted">Rights holders who prefer a formal channel can also use <a href="https://docs.github.com/en/site-policy/content-removal-policies/dmca-takedown-policy" target="_blank" rel="noreferrer">GitHub's DMCA process</a>, since the site is hosted on GitHub Pages.</p>
        </>
      )}
    </div>
  );
}
