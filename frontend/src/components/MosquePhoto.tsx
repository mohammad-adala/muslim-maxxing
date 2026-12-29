export function MosquePhoto({ dim = false }: { dim?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <img
        src="/mosque-hall.jpg"
        alt=""
        className={`h-full w-full object-cover object-center ${dim ? 'scale-105 opacity-45' : 'opacity-100'}`}
      />
      <div
        className={`absolute inset-0 ${
          dim
            ? 'bg-[linear-gradient(180deg,rgba(7,20,15,0.55),rgba(7,20,15,0.82))]'
            : 'bg-[linear-gradient(180deg,rgba(7,20,15,0.28),rgba(7,20,15,0.58))]'
        }`}
      />
    </div>
  )
}
