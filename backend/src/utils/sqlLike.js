// Thoát ký tự đặc biệt của LIKE; câu SQL dùng kèm ESCAPE '!'.
const escapeLike = (value) => value.replace(/[!%_]/g, (char) => `!${char}`);

module.exports = { escapeLike };
