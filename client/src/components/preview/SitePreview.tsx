interface SiteData {
  name: string;
  content: Record<string, any> | null;
  images: Array<{ id: string; type: string; url: string }>;
}

interface Section {
  type: string;
  headline?: string;
  subheadline?: string;
  title?: string;
  text?: string;
  items?: Array<{ name: string; description: string }>;
}

export default function SitePreview({ site }: { site: SiteData }) {
  const content = site.content;
  const generated = content?.generatedContent as {
    colorScheme?: Record<string, string>;
    fontFamily?: string;
    sections?: Section[];
  } | null;

  if (!generated?.sections?.length) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <div className="text-center">
          <div className="text-5xl mb-3">👈</div>
          <p className="text-lg">Start chatting to see your site preview</p>
        </div>
      </div>
    );
  }

  const colors = generated.colorScheme || {
    primary: "#4F46E5",
    secondary: "#E0E7FF",
    accent: "#6366F1",
    background: "#FFFFFF",
    text: "#1F2937",
  };

  const logo = site.images.find((img) => img.type === "logo");
  const galleryImages = site.images.filter((img) => img.type === "gallery");

  return (
    <div
      style={{
        backgroundColor: colors.background,
        color: colors.text,
        fontFamily: generated.fontFamily || "system-ui, sans-serif",
      }}
      className="min-h-full"
    >
      {generated.sections.map((section, i) => {
        switch (section.type) {
          case "hero":
            return (
              <div
                key={i}
                style={{ backgroundColor: colors.primary }}
                className="px-8 py-20 text-center text-white"
              >
                {logo && (
                  <img
                    src={logo.url}
                    alt="Logo"
                    className="h-16 mx-auto mb-6 object-contain"
                  />
                )}
                <h1 className="text-4xl font-bold mb-4">
                  {section.headline || site.name}
                </h1>
                {section.subheadline && (
                  <p className="text-xl opacity-90">{section.subheadline}</p>
                )}
              </div>
            );

          case "about":
            return (
              <div key={i} className="px-8 py-16 max-w-3xl mx-auto">
                <h2
                  className="text-2xl font-bold mb-4"
                  style={{ color: colors.primary }}
                >
                  {section.title || "About Us"}
                </h2>
                <p className="text-lg leading-relaxed">{section.text}</p>
              </div>
            );

          case "services":
            return (
              <div
                key={i}
                className="px-8 py-16"
                style={{ backgroundColor: colors.secondary }}
              >
                <div className="max-w-5xl mx-auto">
                  <h2
                    className="text-2xl font-bold mb-8 text-center"
                    style={{ color: colors.primary }}
                  >
                    {section.title || "Our Services"}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {section.items?.map((item, j) => (
                      <div
                        key={j}
                        className="bg-white rounded-xl p-6 shadow-sm"
                      >
                        <h3 className="font-semibold mb-2">{item.name}</h3>
                        <p className="text-sm opacity-75">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );

          case "gallery":
            return (
              <div key={i} className="px-8 py-16 max-w-5xl mx-auto">
                <h2
                  className="text-2xl font-bold mb-8 text-center"
                  style={{ color: colors.primary }}
                >
                  {section.title || "Gallery"}
                </h2>
                {galleryImages.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {galleryImages.map((img) => (
                      <img
                        key={img.id}
                        src={img.url}
                        alt=""
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-400">
                    Upload images to see them here
                  </p>
                )}
              </div>
            );

          case "hours":
            return (
              <div
                key={i}
                className="px-8 py-16"
                style={{ backgroundColor: colors.secondary }}
              >
                <div className="max-w-md mx-auto">
                  <h2
                    className="text-2xl font-bold mb-6 text-center"
                    style={{ color: colors.primary }}
                  >
                    {section.title || "Business Hours"}
                  </h2>
                  {content?.businessHours ? (
                    <div className="bg-white rounded-xl p-6 shadow-sm space-y-2">
                      {Object.entries(
                        content.businessHours as Record<string, any>
                      ).map(([day, hours]: [string, any]) => (
                        <div
                          key={day}
                          className="flex justify-between text-sm"
                        >
                          <span className="capitalize font-medium">{day}</span>
                          <span className="text-gray-500">
                            {hours === "closed"
                              ? "Closed"
                              : `${hours.open} - ${hours.close}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-gray-400">
                      Share your hours and they'll appear here
                    </p>
                  )}
                </div>
              </div>
            );

          case "contact":
            return (
              <div key={i} className="px-8 py-16 max-w-md mx-auto text-center">
                <h2
                  className="text-2xl font-bold mb-6"
                  style={{ color: colors.primary }}
                >
                  {section.title || "Contact Us"}
                </h2>
                <div className="space-y-3">
                  {content?.phone && (
                    <p className="text-lg">{content.phone}</p>
                  )}
                  {content?.email && (
                    <p className="text-lg">{content.email}</p>
                  )}
                  {content?.address && (
                    <p className="text-lg">{content.address}</p>
                  )}
                  {!content?.phone && !content?.email && !content?.address && (
                    <p className="text-gray-400">
                      Share your contact info to display it here
                    </p>
                  )}
                </div>
              </div>
            );

          case "social":
            return (
              <div
                key={i}
                className="px-8 py-8 text-center"
                style={{ backgroundColor: colors.primary }}
              >
                <h2 className="text-lg font-semibold text-white mb-4">
                  {section.title || "Follow Us"}
                </h2>
                <div className="flex justify-center gap-4">
                  {content?.facebook && (
                    <a
                      href={content.facebook}
                      className="text-white opacity-80 hover:opacity-100"
                    >
                      Facebook
                    </a>
                  )}
                  {content?.instagram && (
                    <a
                      href={content.instagram}
                      className="text-white opacity-80 hover:opacity-100"
                    >
                      Instagram
                    </a>
                  )}
                  {content?.twitter && (
                    <a
                      href={content.twitter}
                      className="text-white opacity-80 hover:opacity-100"
                    >
                      Twitter
                    </a>
                  )}
                  {content?.linkedin && (
                    <a
                      href={content.linkedin}
                      className="text-white opacity-80 hover:opacity-100"
                    >
                      LinkedIn
                    </a>
                  )}
                  {content?.youtube && (
                    <a
                      href={content.youtube}
                      className="text-white opacity-80 hover:opacity-100"
                    >
                      YouTube
                    </a>
                  )}
                  {content?.tiktok && (
                    <a
                      href={content.tiktok}
                      className="text-white opacity-80 hover:opacity-100"
                    >
                      TikTok
                    </a>
                  )}
                </div>
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
