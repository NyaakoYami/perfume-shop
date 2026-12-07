// Tuyết rơi trang trí: giá trị cố định để không đổi giữa các lần render.
const flakes = Array.from({ length: 24 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  size: `${0.7 + (index % 4) * 0.25}rem`,
  duration: `${9 + (index % 7) * 2}s`,
  delay: `${-(index % 9) * 1.3}s`
}));

const Snow = () => (
  <div className="snow" aria-hidden="true">
    {flakes.map((flake, index) => (
      <span key={index} style={{ left: flake.left, fontSize: flake.size,
        animationDuration: flake.duration, animationDelay: flake.delay }}>
        ❄
      </span>
    ))}
  </div>
);

export default Snow;
