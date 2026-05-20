function SectionTitle({ eyebrow, title, description, align = 'left' }) {
  const centered = align === 'center'

  return (
    <div className={centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      {eyebrow && (
        <p className="mb-3 text-sm font-black uppercase tracking-[0.22em] text-[#A7EBF2]">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-8 text-slate-300 sm:text-lg">
          {description}
        </p>
      )}
    </div>
  )
}

export default SectionTitle
