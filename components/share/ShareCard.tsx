/* eslint-disable @next/next/no-img-element -- next/og draws plain elements, not next/image. */

export interface ShareCardProps {
  heading: string;
  /** Short facts under the heading. */
  facts: string;
  /** What the friend says. */
  line: string;
  rating?: string | null;
  poster?: string | null;
  hostArt: string;
  reelArt: string;
}

function headingSize(heading: string, hasPoster: boolean): number {
  const size = heading.length > 60 ? 44 : heading.length > 34 ? 54 : heading.length > 18 ? 68 : 84;
  return hasPoster ? size : size + 8;
}

/** Drawn by next/og, which supports only inline styles and flexbox. */
export default function ShareCard(props: ShareCardProps) {
  const { heading, facts, line, rating, poster, hostArt, reelArt } = props;
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        position: "relative",
        padding: 56,
        gap: 48,
        fontFamily: "Bricolage, Bricolage Extended",
        color: "#0a0a0a",
        backgroundColor: "#fafafa",
        backgroundImage:
          "radial-gradient(circle at 5% 10%, #e3d8ff 0%, rgba(227,216,255,0) 45%), radial-gradient(circle at 95% 5%, #d6f7da 0%, rgba(214,247,218,0) 42%), radial-gradient(circle at 60% 110%, #ffd2c6 0%, rgba(255,210,198,0) 55%)",
      }}
    >
      {poster && (
        <img
          src={poster}
          alt=""
          width={345}
          height={518}
          style={{
            borderRadius: 24,
            objectFit: "cover",
            boxShadow: "0 18px 40px rgba(0,0,0,0.28)",
          }}
        />
      )}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: poster ? 430 : 700,
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 800 }}
        >
          <img src={reelArt} alt="" width={54} height={54} />
          FilmList
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "block",
              lineClamp: 4,
              fontSize: headingSize(heading, Boolean(poster)),
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
            }}
          >
            {heading}
          </div>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 500, color: "#4b4b4b" }}>
            {facts}
          </div>
        </div>
        <div style={{ display: "flex", height: 52 }}>
          {rating && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0 22px",
                borderRadius: 26,
                backgroundColor: "#0a0a0a",
                color: "#ffffff",
                fontSize: 26,
                fontWeight: 800,
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#ffbf1f">
                <path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7l-6.2 3.5 1.4-7L2 9.4l7-.8z" />
              </svg>
              {`${rating} on TMDB`}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 44,
          bottom: 28,
          width: 290,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            textAlign: "center",
            justifyContent: "center",
            padding: "14px 22px",
            borderRadius: 24,
            backgroundColor: "#c23a0e",
            color: "#ffffff",
            fontSize: 25,
            fontWeight: 800,
            lineHeight: 1.15,
          }}
        >
          {line}
        </div>
        <svg width="34" height="18" viewBox="0 0 34 18" fill="#c23a0e" style={{ marginBottom: 8 }}>
          <path d="M0 0h34L17 18z" />
        </svg>
        <img src={hostArt} alt="" height={410} />
      </div>
    </div>
  );
}
