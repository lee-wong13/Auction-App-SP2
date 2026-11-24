import "../style.css";

const ROOT = import.meta.env.BASE_URL;

export function footerHtml() {
  const year = new Date().getFullYear();

  return `
  <div id="divider" class="border-t border-line mt-8"></div>
    <footer class="site-footer">
      <div class="max-w-6xl mx-auto mt-8 mb-8 px-24 flex justify-between items-center">
        <span class="text-muted font-sans text-sm">© ${new Date().getFullYear()} Bidly</span>
        <span class="text-muted font-sans text-sm">Powered by the Noroff Auction API</span>
      </div>
    </footer>`;
}
