// MODUCRYPT - simulasi Caesar Cipher dengan aritmetika modular
document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  const encryptMode = $("encryptMode");
  const decryptMode = $("decryptMode");
  const encryptPanel = $("encryptPanel");
  const decryptPanel = $("decryptPanel");

  function showMode(mode) {
    const isEncrypt = mode === "encrypt";
    encryptPanel.hidden = !isEncrypt;
    decryptPanel.hidden = isEncrypt;
    encryptMode.classList.toggle("active", isEncrypt);
    decryptMode.classList.toggle("active", !isEncrypt);
    encryptMode.setAttribute("aria-pressed", String(isEncrypt));
    decryptMode.setAttribute("aria-pressed", String(!isEncrypt));
    const activePanel = isEncrypt ? encryptPanel : decryptPanel;
    activePanel.classList.remove("mode-panel-enter");
    void activePanel.offsetWidth;
    activePanel.classList.add("mode-panel-enter");

    // Setelah opsi dipilih, arahkan tampilan ke area input mode tersebut.
    requestAnimationFrame(() => {
      activePanel.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    });
  }

  encryptMode.addEventListener("click", () => showMode("encrypt"));
  decryptMode.addEventListener("click", () => showMode("decrypt"));

  // Pemilih kunci: nilai awal 5, tetap dapat diubah dari 1 sampai 25.
  function updateKeyPicker(input) {
    const output = $(input.id + "Value");
    const min = Number(input.min);
    const max = Number(input.max);
    const value = Number(input.value);
    const progress = ((value - min) / (max - min)) * 100;
    output.textContent = String(value);
    input.style.setProperty("--range-progress", progress + "%");
    input.setAttribute("aria-valuetext", "Kunci " + value);
  }

  [$("encryptShift"), $("decryptShift")].forEach((input) => {
    updateKeyPicker(input);
    input.addEventListener("input", () => updateKeyPicker(input));
  });

  document.querySelectorAll("[data-key-for]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = $(button.dataset.keyFor);
      const min = Number(input.min);
      const max = Number(input.max);
      input.value = String(Math.min(max, Math.max(min, Number(input.value) + Number(button.dataset.step))));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  // Format otomatis DD-MM-YYYY ketika pengguna mengetik atau menempel angka.
  function formatDateInput(input) {
    input.addEventListener("input", () => {
      const digits = input.value.replace(/\D/g, "").slice(0, 8);
      let formatted = digits;
      if (digits.length > 4) {
        formatted = digits.slice(0, 2) + "-" + digits.slice(2, 4) + "-" + digits.slice(4);
      } else if (digits.length > 2) {
        formatted = digits.slice(0, 2) + "-" + digits.slice(2);
      }
      input.value = formatted;
    });
  }

  formatDateInput($("encryptDate"));
  formatDateInput($("decryptDate"));

  // Tombol saran mengisi contoh yang sesuai dengan mode aktif.
  $("encryptSample").addEventListener("click", () => {
    $("encryptName").value = "ANDI";
    $("encryptDate").value = "15-08-2005";
    $("encryptShift").value = "5";
    updateKeyPicker($("encryptShift"));
    setError("encryptError", "");
    $("encryptResults").hidden = true;
  });

  $("decryptSample").addEventListener("click", () => {
    $("decryptName").value = "FSIN";
    $("decryptDate").value = "60-53-7550";
    $("decryptShift").value = "5";
    updateKeyPicker($("decryptShift"));
    setError("decryptError", "");
    $("decryptResults").hidden = true;
  });

  function shiftName(value, key, decrypt = false) {
    const amount = decrypt ? -key : key;
    return [...value].map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCharCode((((code - 65 + amount) % 26 + 26) % 26) + 65);
      }
      if (code >= 97 && code <= 122) {
        return String.fromCharCode((((code - 97 + amount) % 26 + 26) % 26) + 97);
      }
      return char;
    }).join("");
  }

  // Hanya digit yang digeser; tanda strip dan karakter lain tetap pada posisinya.
  function shiftDate(value, key, decrypt = false) {
    const amount = decrypt ? -key : key;
    return [...value].map((char) => {
      if (char >= "0" && char <= "9") {
        return String(decrypt ? ((Number(char) - key) % 10 + 10) % 10 : (Number(char) + key) % 10);
      }
      return char;
    }).join("");
  }

  function validDateFormat(value) {
    return /^\d{2}-\d{2}-\d{4}$/.test(value);
  }

  function validRealDate(value) {
    if (!validDateFormat(value)) return false;
    const [day, month, year] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day;
  }

  function setError(id, message) {
    $(id).textContent = message;
  }

  // Gulir otomatis ke hasil setelah proses berhasil.
  function revealResults(element) {
    element.hidden = false;
    element.classList.remove("results-enter");
    void element.offsetWidth;
    element.classList.add("results-enter");

    // Tunggu satu frame agar panel tampil sebelum posisi gulir dihitung.
    requestAnimationFrame(() => {
      element.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    });
  }


  $("encryptForm").addEventListener("submit", (event) => {
    event.preventDefault();
    setError("encryptError", "");

    const name = $("encryptName").value.trim();
    const date = $("encryptDate").value.trim();
    const key = Number($("encryptShift").value);

    if (!name || !date) {
      setError("encryptError", "Nama dan tanggal lahir wajib diisi.");
      $("encryptResults").hidden = true;
      return;
    }
    if (!/^[A-Za-z\s.,'-]+$/.test(name)) {
      setError("encryptError", "Nama hanya boleh berisi huruf A–Z, spasi, dan tanda baca sederhana.");
      $("encryptResults").hidden = true;
      return;
    }
    if (!validRealDate(date)) {
      setError("encryptError", "Tanggal tidak valid. Masukkan tanggal dengan format DD-MM-YYYY, misalnya 15-08-2005.");
      $("encryptResults").hidden = true;
      return;
    }

    $("encryptOutputName").textContent = shiftName(name, key);
    $("encryptOutputDate").textContent = shiftDate(date, key);
    revealResults($("encryptResults"));
  });

  $("decryptForm").addEventListener("submit", (event) => {
    event.preventDefault();
    setError("decryptError", "");

    const name = $("decryptName").value.trim();
    const date = $("decryptDate").value.trim();
    const key = Number($("decryptShift").value);

    if (!name || !date) {
      setError("decryptError", "Nama dan tanggal terenkripsi wajib diisi.");
      $("decryptResults").hidden = true;
      return;
    }
    if (!validDateFormat(date)) {
      setError("decryptError", "Format tanggal terenkripsi harus DD-MM-YYYY.");
      $("decryptResults").hidden = true;
      return;
    }

    $("decryptOutputName").textContent = shiftName(name, key, true);
    $("decryptOutputDate").textContent = shiftDate(date, key, true);
    revealResults($("decryptResults"));
  });

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const target = $(button.dataset.copy);
      const text = target ? target.textContent : "";
      if (!text || text === "—") return;

      try {
        await navigator.clipboard.writeText(text);
        const original = button.textContent;
        button.textContent = "Tersalin!";
        window.setTimeout(() => { button.textContent = original; }, 1200);
      } catch {
        // Fallback untuk browser yang tidak mengizinkan Clipboard API.
        const temp = document.createElement("textarea");
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
        button.textContent = "Tersalin!";
        window.setTimeout(() => { button.textContent = "Salin"; }, 1200);
      }
    });
  });
});
