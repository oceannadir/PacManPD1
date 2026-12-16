using System;
namespace Microsoft.Xna.Framework {
  public struct Point : IEquatable<Point> { public int X, Y; public Point(int x,int y){X=x;Y=y;}
    public static Point Zero { get { return new Point(); } }
    public static Point operator +(Point a, Point b){return new Point(a.X+b.X,a.Y+b.Y);} public static Point operator -(Point a, Point b){return new Point(a.X-b.X,a.Y-b.Y);}
    public static bool operator ==(Point a, Point b){return a.X==b.X&&a.Y==b.Y;} public static bool operator !=(Point a, Point b){return !(a==b);}
    public bool Equals(Point o){return this==o;} public override bool Equals(object o){return o is Point && this==(Point)o;} public override int GetHashCode(){return X*31+Y;}
    public Vector2 ToVector2(){return new Vector2(X,Y);} }
  public struct Vector2 { public float X,Y; public Vector2(float v){X=v;Y=v;} public Vector2(float x,float y){X=x;Y=y;} public static bool operator ==(Vector2 a,Vector2 b){return a.X==b.X&&a.Y==b.Y;} public static bool operator !=(Vector2 a,Vector2 b){return !(a==b);} public override bool Equals(object o){return false;} public override int GetHashCode(){return 0;} public static Vector2 Zero{get{return new Vector2();}} public static Vector2 One{get{return new Vector2(1,1);}}
    public static Vector2 operator +(Vector2 a, Vector2 b){return a;} public static Vector2 operator -(Vector2 a, Vector2 b){return a;} public static Vector2 operator *(Vector2 a, float b){return a;} public static Vector2 operator *(float b,Vector2 a){return a;} public static Vector2 operator /(Vector2 a, float b){return a;}
    public float Length(){return 0;} public static float DistanceSquared(Vector2 a, Vector2 b){return 0;} public static Vector2 Normalize(Vector2 v){return v;} public Point ToPoint(){return new Point();} }
  public struct Rectangle { public int X,Y,Width,Height; public Rectangle(int x,int y,int w,int h){X=x;Y=y;Width=w;Height=h;} public int Left{get{return X;}} public int Right{get{return X;}} public int Top{get{return Y;}} public int Bottom{get{return Y;}} public Point Center{get{return new Point(X+Width/2,Y+Height/2);}} public bool Intersects(Rectangle r){return false;} public bool Contains(Point p){return false;} }
  public struct Color { public static Color White, Black, Yellow, Red, Green, Gray; public static Color operator *(Color c, float f){return c;} }
  public class GameTime { public TimeSpan ElapsedGameTime; public TimeSpan TotalGameTime; }
  public static class MathHelper { public const float PiOver2 = 1.57f; public static float Clamp(float v,float a,float b){return v;} }
}
namespace Microsoft.Xna.Framework.Graphics {
  using Microsoft.Xna.Framework;
  public partial class GraphicsDevice {}
  public class Texture2D { public int Width, Height; public Texture2D(GraphicsDevice g,int w,int h){} public void SetData<T>(T[] d){} }
  public class SpriteFont { public Vector2 MeasureString(string s){return new Vector2();} }
  public enum SpriteEffects { None }
  public partial class SpriteBatch { public void Draw(Texture2D t, Rectangle d, Color c){} public void Draw(Texture2D t, Rectangle d, Rectangle? s, Color c, float r, Vector2 o, SpriteEffects e, float l){} public void Draw(Texture2D t, Vector2 p, Rectangle? s, Color c){} public void Draw(Texture2D t, Rectangle d, Rectangle? s, Color c){} public void DrawString(SpriteFont f,string s,Vector2 p,Color c){} }
}
namespace Microsoft.Xna.Framework.Content { public partial class ContentManager {} }
namespace Microsoft.Xna.Framework.Input {
  public enum Keys { Back, A=65, B,C,D,E,F, G, H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z, Enter=13, Space=32, Up=38, Down, Left, Right, Escape }
  public struct KeyboardState { public bool IsKeyDown(Keys k){return false;} public bool IsKeyUp(Keys k){return true;} }
  public enum ButtonState { Released, Pressed } public struct MouseState { public ButtonState LeftButton, RightButton; public int X, Y; public Point Position; } public static class Mouse { public static MouseState GetState(){return new MouseState();} }
  public static class Keyboard { public static KeyboardState GetState(){return new KeyboardState();} }
}
