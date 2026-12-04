export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: 0, y: 0, down: false, rightDown: false },
    click: null,
    wheel: 0,
  };

  const keyName = (event) => event.key.length === 1 ? event.key.toLowerCase() : event.key;

  window.addEventListener('keydown', (event) => {
    const key = keyName(event);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(event.key)) event.preventDefault();
    if (!input.keys.has(key)) input.pressed.add(key);
    input.keys.add(key);
  });

  window.addEventListener('keyup', (event) => {
    input.keys.delete(keyName(event));
  });

  window.addEventListener('blur', () => {
    input.keys.clear();
    input.mouse.down = false;
    input.mouse.rightDown = false;
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = event.clientX - rect.left;
    input.mouse.y = event.clientY - rect.top;
  });

  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    input.mouse.x = x;
    input.mouse.y = y;
    if (event.button === 0) {
      input.mouse.down = true;
      input.click = { x, y, button: 0 };
    }
    if (event.button === 2) input.mouse.rightDown = true;
  });

  window.addEventListener('mouseup', (event) => {
    if (event.button === 0) input.mouse.down = false;
    if (event.button === 2) input.mouse.rightDown = false;
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    input.wheel += event.deltaY;
  }, { passive: false });

  input.endFrame = () => {
    input.pressed.clear();
    input.click = null;
    input.wheel = 0;
  };

  return input;
}

export function isDown(input, ...names) {
  return names.some((name) => input.keys.has(name));
}

export function wasPressed(input, ...names) {
  return names.some((name) => input.pressed.has(name));
}
