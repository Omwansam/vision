export function ArticleBody({ blocks }) {
  return (
    <div className="article-body space-y-5 text-[17px] leading-[1.7] text-ink">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading':
            return (
              <h2 key={idx} className="pt-5 text-[1.75rem] leading-tight text-ink">
                {block.text}
              </h2>
            )
          case 'list':
            return (
              <ul key={idx} className="list-disc space-y-2 pl-6">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )
          case 'quote':
            return (
              <blockquote key={idx} className="my-7 rounded-[22px] bg-mist p-6 lg:p-8">
                <p className="font-serif text-[1.375rem] leading-snug text-ink">&ldquo;{block.text}&rdquo;</p>
                {block.attribution && (
                  <footer className="mt-3 text-sm text-slate">{block.attribution}</footer>
                )}
              </blockquote>
            )
          default:
            return <p key={idx}>{block.text}</p>
        }
      })}
    </div>
  )
}
