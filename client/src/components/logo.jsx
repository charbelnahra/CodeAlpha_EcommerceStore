export default function Logo() {
  return (
    <span className="flex items-center gap-2">
      <img src="/favicon.svg" alt="" className="h-10 w-10" />
      <span
        className="translate-y-[5px] text-2xl font-bold tracking-tight text-[#222222]"
        style={{ fontFamily: "Poppins, system-ui, sans-serif" }}
      >
        Shteri<span className="text-[#C69B55]"></span>
      </span>
    </span>
  );
}
