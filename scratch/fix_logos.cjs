const fs = require("fs");
const root = "C:/Users/kiran karki/Desktop/himalayan-sync/";

// Footer.tsx
{
  const p = root + "src/components/Footer.tsx";
  let s = fs.readFileSync(p, "utf8");
  s = s.replace(/src=\{logoAsset\.url\}/g, "src={logoImg}");
  fs.writeFileSync(p, s, "utf8");
}

// AdminLogin.tsx
{
  const p = root + "src/pages/AdminLogin.tsx";
  let s = fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
  s = s.replace(
    `          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 mb-4">\n            <Mountain className="h-8 w-8 text-accent" />\n          </div>`,
    `          <div className="inline-flex items-center justify-center rounded-2xl bg-white p-2.5 shadow-lg mb-4">\n            <img src={logoImg} alt="Himalayan Sync" className="h-14 w-auto object-contain" />\n          </div>`
  );
  fs.writeFileSync(p, s, "utf8");
}

console.log("Updated Footer.tsx and AdminLogin.tsx logos");
