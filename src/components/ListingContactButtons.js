import Icon from "./Icon";

export default function ListingContactButtons({
  phone,
  whatsapp,
  title = "your property",
}) {
  const normalize = (value) => {
    const digits = (value || "").replace(/\D/g, "");
    const number = digits.length === 10 ? `91${digits}` : digits;
    return /^\d{7,15}$/.test(number) ? number : "";
  };
  const number = normalize(phone);
  const whatsappNumber = normalize(whatsapp || phone);
  if (!number && !whatsappNumber) return null;
  return (
    <div className="grid grid-cols-2 gap-2 py-2">
      {number && (
        <a
          href={`tel:+${number}`}
          aria-label={`Call listing contact ${phone}`}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-navy px-3 text-xs font-bold text-white no-underline hover:opacity-90"
        >
          <Icon name="phone" size={16} /> Call
        </a>
      )}
      {whatsappNumber && (
        <a
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello, I am interested in ${title} on DealBhaiya.`)}`}
          aria-label={`WhatsApp listing contact ${whatsapp || phone}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#087f5b] px-3 text-xs font-bold text-white no-underline hover:opacity-90"
        >
          <Icon name="whatsapp" size={16} /> WhatsApp
        </a>
      )}
    </div>
  );
}
