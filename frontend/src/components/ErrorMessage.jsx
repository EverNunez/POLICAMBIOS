function ErrorMessage({ message = 'No se pudo cargar la información.' }) {
  return (
    <div className="rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm font-semibold text-amber-100 shadow-lg shadow-[#011C40]/20">
      {message}
    </div>
  )
}

export default ErrorMessage
