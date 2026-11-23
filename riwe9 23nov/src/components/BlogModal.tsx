import React from 'react';
import { X, Clock, BookOpen, FileText, ArrowRight, ArrowLeft, Sparkles, CheckCircle } from 'lucide-react';
import { BlogPost, ContentPage, Language } from '../types';

interface BlogModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePost: BlogPost | null;
  activePage: ContentPage | null;
  allPosts: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
  currentLang: Language;
}

export const BlogModal: React.FC<BlogModalProps> = ({
  isOpen,
  onClose,
  activePost,
  activePage,
  allPosts,
  onSelectPost,
  currentLang,
}) => {
  if (!isOpen) return null;
  const isRtl = currentLang === 'ar';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#EAE4DC] flex items-center justify-between bg-[#FAF9F6] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2271b1]/10 text-[#2271b1] flex items-center justify-center">
              {activePage ? <FileText className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#2271b1] uppercase tracking-wider block">
                {activePage ? "Page de Contenu" : "Conseils & Inspiration"}
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#2D2A26] line-clamp-1">
                {activePage ? activePage.title : (activePost ? activePost.title : "Articles & Conseils")}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-[#7C756B] hover:text-[#2D2A26] rounded-full hover:bg-[#F2ECE3] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* VIEW 1: SINGLE BLOG POST */}
          {activePost && (
            <article className="space-y-6">
              <div className="relative rounded-2xl overflow-hidden aspect-[16/9] max-h-[360px] border border-[#EAE4DC] bg-[#FAF9F6]">
                <img
                  src={activePost.coverImage}
                  alt={activePost.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 rtl:left-auto rtl:right-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold text-[#2D2A26] shadow-sm">
                  {activePost.category}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#7C756B]">
                  <span className="font-medium text-[#2D2A26]">{activePost.author}</span>
                  <span>•</span>
                  <span>{activePost.publishedAt}</span>
                  {activePost.readTimeMinutes && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{activePost.readTimeMinutes} min de lecture</span>
                      </span>
                    </>
                  )}
                </div>

                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D2A26] leading-snug">
                  {isRtl && activePost.titleAr ? activePost.titleAr : activePost.title}
                </h1>

                <p className="text-sm font-medium text-[#7C756B] italic border-l-2 rtl:border-l-0 rtl:border-r-2 border-[#8A9A86] pl-3 rtl:pl-0 rtl:pr-3 py-1">
                  {activePost.excerpt}
                </p>
              </div>

              <div className="prose prose-sm max-w-none text-xs sm:text-sm text-[#4A453F] leading-relaxed whitespace-pre-line border-t border-[#EAE4DC] pt-4">
                {activePost.content}
              </div>

              {/* Other Articles in Blog */}
              <div className="pt-6 border-t border-[#EAE4DC] space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#7C756B]">
                  Autres articles à découvrir
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {allPosts
                    .filter((p) => p.id !== activePost.id)
                    .slice(0, 2)
                    .map((post) => (
                      <button
                        key={post.id}
                        onClick={() => onSelectPost(post)}
                        className="text-left rtl:text-right p-3 rounded-xl border border-[#EAE4DC] hover:border-[#2271b1] bg-[#FAF9F6] transition-all flex items-center gap-3 group"
                      >
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="w-14 h-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-[#2D2A26] line-clamp-1 group-hover:text-[#2271b1]">
                            {post.title}
                          </p>
                          <p className="text-[10px] text-[#7C756B] line-clamp-1 mt-0.5">
                            {post.excerpt}
                          </p>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            </article>
          )}

          {/* VIEW 2: CONTENT PAGE (Guide des tailles, Livraison) */}
          {activePage && (
            <div className="space-y-6">
              <div className="space-y-2 border-b border-[#EAE4DC] pb-4">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D2A26]">
                  {isRtl && activePage.titleAr ? activePage.titleAr : activePage.title}
                </h1>
                <p className="text-xs text-[#7C756B]">
                  Dernière mise à jour : {activePage.updatedAt}
                </p>
              </div>

              <div className="text-xs sm:text-sm text-[#4A453F] leading-relaxed whitespace-pre-line bg-[#FAF9F6] p-5 rounded-xl border border-[#EAE4DC]">
                {isRtl && activePage.contentAr ? activePage.contentAr : activePage.content}
              </div>

              <div className="p-4 bg-[#F0F6FB] rounded-xl border border-[#2271b1]/20 flex items-center gap-3 text-xs text-[#2271b1]">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>Une question supplémentaire ? Contactez notre service client tunisien par WhatsApp au <strong>+216 29 450 120</strong>.</span>
              </div>
            </div>
          )}

          {/* VIEW 3: LIST OF ARTICLES IF NONE SELECTED */}
          {!activePost && !activePage && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allPosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => onSelectPost(post)}
                    className="cursor-pointer group bg-[#FAF9F6] rounded-xl border border-[#EAE4DC] overflow-hidden hover:border-[#2271b1] transition-all flex flex-col"
                  >
                    <div className="aspect-[16/9] overflow-hidden">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-[#2271b1] uppercase tracking-wider">
                          {post.category}
                        </span>
                        <h4 className="font-bold text-sm text-[#2D2A26] line-clamp-2 group-hover:text-[#2271b1]">
                          {post.title}
                        </h4>
                        <p className="text-xs text-[#7C756B] line-clamp-2 mt-1">
                          {post.excerpt}
                        </p>
                      </div>
                      <div className="pt-2 text-[11px] font-semibold text-[#2271b1] flex items-center gap-1">
                        <span>Lire l'article</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#EAE4DC] bg-[#FAF9F6] flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-white text-xs font-semibold rounded-xl transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
