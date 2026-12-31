/* main.js: dipakai semua halaman */
(() => {
  // function reusable untuk memasang CSS
  function tambahGaya(css) {
    const gaya = document.createElement("style");
    gaya.textContent = css;
    document.head.appendChild(gaya);
  }

  // alamat gambar dihitung dari letak main.js
  const VIDEO = new URL("cantarella.mp4", document.currentScript.src).href;

  // gaya untuk modal dan FAQ
  tambahGaya(`
    .modal-latar { position: fixed; inset: 0; z-index: 999; display: flex;
      align-items: center; justify-content: center; padding: 16px;
      background: rgba(28, 24, 74, 0.6); backdrop-filter: blur(6px); }
    .modal-latar[hidden] { display: none; }
    .modal-kotak { width: min(520px, 100%); display: flex; flex-direction: column;
      gap: 12px; animation: modal-muncul 0.22s ease-out; }
    .modal-pesan { margin: 0; padding: 14px 18px; border-radius: 18px;
      text-align: center; font-size: 18px; font-weight: 700; color: #2c2a6b;
      background: rgba(232, 236, 255, 0.92); border: 1px solid #aab4f5; }
    .modal-gambar { display: flex; align-items: flex-end; justify-content: center;
      gap: 16px; aspect-ratio: 16 / 9; padding: 16px; border-radius: 22px;
      position: relative; overflow: hidden; background: #2c2a6b; border: 2px solid #aab4f5;
      box-shadow: 0 24px 60px rgba(28, 24, 74, 0.5); }
    .modal-gambar video { position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: cover; pointer-events: none; }
    .modal-gambar button { position: relative; z-index: 1; flex: 1; max-width: 170px; padding: 12px; border-radius: 30px;
      font: inherit; font-weight: 700; color: #fff; cursor: pointer;
      text-shadow: 0 1px 4px rgba(20, 16, 60, 0.8);
      background: rgba(120, 130, 230, 0.28);
      border: 1px solid rgba(255, 255, 255, 0.65);
      backdrop-filter: blur(10px) saturate(150%);
      -webkit-backdrop-filter: blur(10px) saturate(150%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 8px 20px rgba(28, 24, 74, 0.35);
      transition: transform 0.2s, background 0.2s; }
    .modal-gambar button:hover { transform: translateY(-2px);
      background: rgba(120, 130, 230, 0.5); }
    .modal-gambar .modal-ya { background: rgba(170, 100, 220, 0.45); }
    .modal-gambar .modal-ya:hover { background: rgba(170, 100, 220, 0.7); }
    @keyframes modal-muncul { from { opacity: 0; transform: scale(0.9); } }
    .faq { width: min(700px, 92%); margin: 32px auto; }
    .faq-item { margin-bottom: 10px; border-radius: 12px; overflow: hidden;
      background: #71364f; color: #fff0f6; }
    .faq-tanya { width: 100%; display: flex; justify-content: space-between;
      gap: 12px; padding: 16px; border: 0; background: none; color: inherit;
      font: inherit; font-weight: bold; text-align: left; cursor: pointer; }
    .faq-tanya::after { content: "+"; }
    .faq-tanya[aria-expanded="true"]::after { content: "\\2212"; }
    .faq-jawab { padding: 0 16px 16px; line-height: 1.6; }
    .faq-jawab[hidden] { display: none; }
  `);

  /* ACCORDION FAQ EKSKLUSIF */
  const tombolFaq = document.querySelectorAll(".faq-tanya");

  function aturFaq(tombol, buka) {
    tombol.setAttribute("aria-expanded", buka);
    tombol.nextElementSibling.hidden = !buka;
  }

  tombolFaq.forEach((tombol) => {
    aturFaq(tombol, false);
    tombol.addEventListener("click", () => {
      const sedangTertutup = tombol.getAttribute("aria-expanded") === "false";
      tombolFaq.forEach((lain) => aturFaq(lain, false));
      aturFaq(tombol, sedangTertutup);
    });
  });

  /* MODAL KONFIRMASI HAPUS */
  const modal = document.createElement("div");
  modal.className = "modal-latar";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="modal-kotak" role="dialog" aria-modal="true">
      <p class="modal-pesan"></p>
      <div class="modal-gambar">
        <video src="${VIDEO}" muted loop playsinline preload="auto"></video>
        <button type="button" class="modal-batal">Batal</button>
        <button type="button" class="modal-ya">Ya, hapus</button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  let target = null;
  let disetujui = false;
  const video = modal.querySelector("video");
  video.muted = true;
  const tutup = () => {
    modal.hidden = true;
    video.pause();
  };

  // ditangkap lebih dulu, sebelum aksi hapus yang lain jalan
  document.addEventListener(
    "click",
    (e) => {
      const tombol = e.target.closest(".btn-hapus");
      if (!tombol || disetujui) return;
      e.preventDefault();
      e.stopPropagation();
      target = tombol;
      const baris = tombol.closest("tr, .item");
      const nama =
        baris?.querySelector("h3")?.textContent ||
        baris?.cells?.[1]?.textContent.trim() ||
        "produk ini";
      modal.querySelector(".modal-pesan").textContent = `Hapus ${nama}?`;
      modal.hidden = false;
      video.currentTime = 0;
      video.play().catch(() => {});
      modal.querySelector(".modal-batal").focus();
    },
    true,
  );

  modal.querySelector(".modal-batal").addEventListener("click", tutup);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) tutup();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") tutup();
  });

  modal.querySelector(".modal-ya").addEventListener("click", () => {
    tutup();
    const baris = target.closest("tr, .item");
    const konfirmasiAsli = window.confirm;
    window.confirm = () => true; // sudah dikonfirmasi lewat modal
    disetujui = true;
    target.click(); // jalankan aksi hapus bawaan
    disetujui = false;
    window.confirm = konfirmasiAsli;
    if (baris?.isConnected) baris.remove(); // jika tidak ada aksi bawaan
  });
})()

  

 

 