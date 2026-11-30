import Icon from "./Icon";

export default function ListingContactButtons({
  phone,
  title = "your property",
}) {
  const digits = (phone || "").replace(/\D/g, "");
  const number = digits.length === 10 ? `91${digits}` : digits;
  if (!/^\d{7,15}$/.test(number)) return null;
  return (
    <div className="grid grid-cols-2 gap-2 py-2">
      <a
        href={`tel:+${number}`}
        aria-label={`Call listing contact ${phone}`}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-navy px-3 text-xs font-bold text-white no-underline hover:opacity-90"
      >
        <Icon name="phone" size={16} /> Call
      </a>
      <a
        href={`https://wa.me/${number}?text=${encodeURIComponent(`Hello, I am interested in ${title} on DealBhaiya.`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#087f5b] px-3 text-xs font-bold text-white no-underline hover:opacity-90"
      >
        <Icon name="whatsapp" size={16} /> WhatsApp
      </a>
    </div>
  );
}
