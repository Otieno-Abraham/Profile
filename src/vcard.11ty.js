const fs = require("fs");
const path = require("path");
const site = require("./_data/site.js");

// Contact file behind "Save my contact" on /card/. vCard 3.0: CRLF lines, folded at 75 characters.
const fold = (line) => line.slice(0, 75) + (line.slice(75).match(/.{1,74}/g) || []).map((part) => "\r\n " + part).join("");

module.exports = class {
  data() {
    return { permalink: "/abraham-otieno.vcf", eleventyExcludeFromCollections: true };
  }
  render() {
    const photo = fs.readFileSync(path.join(__dirname, "assets", "vcard-photo.jpg")).toString("base64");
    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Otieno;Abraham;;;",
      `FN:${site.name}`,
      "TITLE:Executive Assistant\\, Chief of Staff\\, Operations Partner",
      `TEL;TYPE=CELL,VOICE:${site.phone}`,
      `EMAIL;TYPE=INTERNET,WORK:${site.email}`,
      `URL:${site.url}`,
      `ADR;TYPE=WORK:;;;${site.city};;;${site.country}`,
      `X-SOCIALPROFILE;TYPE=linkedin:${site.linkedin}`,
      `PHOTO;ENCODING=b;TYPE=JPEG:${photo}`,
      "END:VCARD",
    ].map(fold).join("\r\n") + "\r\n";
  }
};
