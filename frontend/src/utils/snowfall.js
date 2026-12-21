// Mô hình bông tuyết cho hiệu ứng tuyết rơi toàn trang (không phụ thuộc DOM).
const flakeCount = (width) => Math.min(Math.max(Math.round(width / 14), 40), 140);

const createFlake = (width, height, random = Math.random, anywhere = true) => {
  const depth = random(); // 0 = xa (nhỏ, chậm, mờ), 1 = gần (lớn, nhanh, rõ)
  return {
    x: random() * width,
    y: anywhere ? random() * height : -10 - random() * 40,
    radius: 1.4 + depth * 3.2,
    speed: 22 + depth * 48,
    sway: 8 + random() * 18,
    phase: random() * Math.PI * 2,
    rate: 0.4 + random() * 0.8,
    alpha: 0.45 + depth * 0.5
  };
};

// dt tính bằng giây, time là tổng thời gian chạy (giây). Trả về true khi bông rơi khỏi màn hình.
const stepFlake = (flake, dt, time, width, height) => {
  flake.y += flake.speed * dt;
  flake.x += Math.sin(time * flake.rate + flake.phase) * flake.sway * dt;
  if (flake.x < -10) flake.x = width + 10;
  if (flake.x > width + 10) flake.x = -10;
  return flake.y > height + 10;
};

export { createFlake, flakeCount, stepFlake };
