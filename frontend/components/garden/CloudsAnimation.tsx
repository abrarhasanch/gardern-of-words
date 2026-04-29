const CLOUDS = [
  { id: 1,  top: '3%',  duration: 80,  delay: 0,    opacity: 0.70, scale: 1.0 },
  { id: 2,  top: '12%', duration: 95,  delay: -15,  opacity: 0.55, scale: 0.8 },
  { id: 3,  top: '6%',  duration: 70,  delay: -30,  opacity: 0.65, scale: 1.1 },
  { id: 4,  top: '20%', duration: 110, delay: -45,  opacity: 0.45, scale: 0.7 },
  { id: 5,  top: '9%',  duration: 85,  delay: -8,   opacity: 0.60, scale: 0.9 },
  { id: 6,  top: '17%', duration: 100, delay: -55,  opacity: 0.50, scale: 1.2 },
  { id: 7,  top: '4%',  duration: 75,  delay: -22,  opacity: 0.70, scale: 0.85 },
  { id: 8,  top: '25%', duration: 120, delay: -38,  opacity: 0.40, scale: 0.75 },
  { id: 9,  top: '14%', duration: 90,  delay: -62,  opacity: 0.58, scale: 1.0 },
  { id: 10, top: '22%', duration: 105, delay: -10,  opacity: 0.48, scale: 0.9 },
];

export function CloudsAnimation() {
  return (
    <div className="absolute top-0 left-0 w-full h-[42%] overflow-hidden pointer-events-none z-10">
      {CLOUDS.map(c => (
        <div
          key={c.id}
          className="absolute"
          style={{
            top: c.top,
            opacity: c.opacity,
            animation: `drift ${c.duration}s linear infinite`,
            animationDelay: `${c.delay}s`,
            transform: `scale(${c.scale})`,
          }}
        >
          <svg width="160" height="80" viewBox="0 0 120 60" fill="none">
            <ellipse cx="28" cy="34" rx="24" ry="18" fill="white" fillOpacity="0.9"/>
            <ellipse cx="60" cy="26" rx="34" ry="24" fill="white" fillOpacity="0.9"/>
            <ellipse cx="92" cy="32" rx="28" ry="19" fill="white" fillOpacity="0.9"/>
          </svg>
        </div>
      ))}
    </div>
  );
}
