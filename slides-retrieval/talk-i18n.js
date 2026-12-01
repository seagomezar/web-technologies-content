/* Localizes window.TALK in place when ?lang=en using self-contained TALK_EN (zero root dependency). */
(() => {
  const mergeList = (base, override) =>
    Array.isArray(base) && Array.isArray(override)
      ? base.map((item, idx) => ({ ...item, ...(override[idx] || {}) }))
      : (override || base);

  const mergeDiagram = (base, override) =>
    Array.isArray(base) && Array.isArray(override)
      ? base.map((card, idx) => {
          const ov = override[idx] || {};
          return { ...card, ...ov, items: mergeList(card.items, ov.items) };
        })
      : (override || base);

  if (I18N.lang === 'en' && window.TALK_EN) {
    TALK.title = TALK_EN.title;
    TALK.defaults = { ...TALK.defaults, ...TALK_EN.defaults };
    if (Array.isArray(TALK_EN.sources)) TALK.sources = TALK_EN.sources;
    TALK.slides = TALK.slides.map(slide => {
      const enSlide = TALK_EN.slides.find(s => s.id === slide.id);
      if (!enSlide) return slide;
      return {
        ...slide,
        ...enSlide,
        meme: slide.meme && enSlide.meme ? { ...slide.meme, ...enSlide.meme } : (enSlide.meme || slide.meme),
        snippet: slide.snippet && enSlide.snippet ? { ...slide.snippet, ...enSlide.snippet } : (enSlide.snippet || slide.snippet),
        qrSpotlight: slide.qrSpotlight && enSlide.qrSpotlight ? { ...slide.qrSpotlight, ...enSlide.qrSpotlight } : (enSlide.qrSpotlight || slide.qrSpotlight),
        actionLink: slide.actionLink && enSlide.actionLink ? { ...slide.actionLink, ...enSlide.actionLink } : (enSlide.actionLink || slide.actionLink),
        diagram: mergeDiagram(slide.diagram, enSlide.diagram),
        points: mergeList(slide.points, enSlide.points),
        media: mergeList(slide.media, enSlide.media),
        demoCards: mergeList(slide.demoCards, enSlide.demoCards),
        socials: mergeList(slide.socials, enSlide.socials),
        codeLegend: mergeList(slide.codeLegend, enSlide.codeLegend),
        options: mergeList(slide.options, enSlide.options),
      };
    });
  }
  TALK.language = I18N.lang;
})();
