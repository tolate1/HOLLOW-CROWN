using System;
namespace HollowCrown.Client
{
    // Pure viewport transform, shared by drawing and pointer input.
    public readonly record struct DistrictCamera(float Scale,RenderPoint Offset)
    {
        public RenderPoint ToScreen(RenderPoint p)=>new(Offset.X+p.X*Scale,Offset.Y+p.Y*Scale);
        public RenderPoint ToWorld(RenderPoint p)=>new((p.X-Offset.X)/Scale,(p.Y-Offset.Y)/Scale);
        public static DistrictCamera Calculate(float vw,float vh,float w,float h,RenderPoint focus,bool overview)
        {
            if(!float.IsFinite(vw)||!float.IsFinite(vh)||!float.IsFinite(w)||!float.IsFinite(h)||!float.IsFinite(focus.X)||!float.IsFinite(focus.Y)||vw<=0||vh<=0||w<=0||h<=0)throw new ArgumentOutOfRangeException();
            float fit=Math.Max(.01f,Math.Min(Math.Max(1,vw-28)/w,Math.Max(1,vh-28)/h));
            float scale=overview?fit:Math.Max(fit,Math.Min(vw/220f,vh/180f));
            float Axis(float viewport,float world,float point)
            {
                float extent=world*scale;
                if(overview||extent<=viewport)return (viewport-extent)/2;
                return Math.Clamp(viewport/2-point*scale,viewport-extent,0);
            }
            return new DistrictCamera(scale,new RenderPoint(Axis(vw,w,focus.X),Axis(vh,h,focus.Y)));
        }
    }
}
