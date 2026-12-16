using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Input;

namespace PacManPD1
{
    public static class UserInput
    {
        private static KeyboardState _currentKeyboard;
        private static KeyboardState _previousKeyboard;
        private static MouseState _currentMouse;
        private static MouseState _previousMouse;

        public static void Update()
        {
            _previousKeyboard = _currentKeyboard;
            _currentKeyboard = Keyboard.GetState();
            _previousMouse = _currentMouse;
            _currentMouse = Mouse.GetState();
        }

        public static bool IsKeyDown(Keys key) => _currentKeyboard.IsKeyDown(key);

        public static bool IsKeyPressed(Keys key) =>
            _currentKeyboard.IsKeyDown(key) && _previousKeyboard.IsKeyUp(key);

        public static bool IsKeyRelease(Keys key) =>
            _currentKeyboard.IsKeyUp(key) && _previousKeyboard.IsKeyDown(key);

        public static Point MousePosition => _currentMouse.Position;

        public static bool IsLeftClick =>
            _currentMouse.LeftButton == ButtonState.Released &&
            _previousMouse.LeftButton == ButtonState.Pressed;
    }
}
