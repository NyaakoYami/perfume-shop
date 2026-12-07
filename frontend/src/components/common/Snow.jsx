// Tuyết rơi trong hero: giá trị cố định để không đổi giữa các lần render.
// Khi người dùng giảm chuyển động, các bông tuyết đứng yên tại chỗ.
const flakes = Array.from({ length: 36 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  top: `${(index * 53) % 100}%`,
  size: `${3 + (index % 4) * 1.5}px`,
  duration: `${11 + (index % 7) * 2}s`,
  delay: `${-(index % 9) * 1.7}s`,
  drift: `${(index % 2 ? 1 : -1) * (8 + (index % 5) * 6)}px`
}));

const Snow = () => (
  <div className="snow" aria-hidden="true">
    {flakes.map((flake, index) => (
      <span key={index} style={{
        left: flake.left, top: flake.top, width: flake.size, height: flake.size,
        animationDuration: flake.duration, animationDelay: flake.delay,
        "--drift": flake.drift
      }} />
    ))}
  </div>
);

export default Snow;
