using System;
using System.Collections.Generic;
using System.Linq;
namespace HollowCrown.Client
{
    public sealed record DistrictProp(RenderPoint Position,string Kind,float Radius);
    public readonly record struct DistrictLight(float Red,float Green,float Blue,float Alpha,float ShadowX,float ShadowY,float ShadowAlpha,float LampAlpha);
    public static class DistrictScenery
    {
        public static DistrictLight Light(int phase)=>phase switch
        {
            0=>new(.57f,.44f,.24f,.07f,7,3,.26f,.08f),
            1=>new(.64f,.51f,.31f,.025f,3,2,.19f,0),
            2=>new(.61f,.28f,.12f,.19f,9,4,.34f,.45f),
            3=>new(.10f,.15f,.29f,.48f,3,2,.13f,.87f),
            _=>throw new ArgumentOutOfRangeException(nameof(phase))
        };
        static uint Hash(string s){uint h=2166136261;foreach(char c in s??"")h=unchecked((h^c)*16777619u);return h;}
        public static IReadOnlyList<DistrictProp> Plan(DistrictFrame frame)
        {
            if(frame.Indoor||frame.Roads==null||frame.Roads.Count==0)return Array.Empty<DistrictProp>();
            var props=new List<DistrictProp>();uint seed=Hash(frame.ArtSeed);
            bool Clear(float x,float y,float radius,bool plaza=false)
            {
                if(x-radius<4||y-radius<4||x+radius>frame.Width-4||y+radius>frame.Height-4)return false;
                foreach(var b in frame.Buildings)
                {
                    if(x+radius>=b.Position.X-4&&x-radius<=b.Position.X+b.Width+4&&y+radius>=b.Position.Y-4&&y-radius<=b.Position.Y+b.Height+4)return false;
                    if(Math.Abs(x-b.Position.X-28)<radius+10&&Math.Abs(y-b.Position.Y-52)<radius+10)return false;
                }
                foreach(var r in frame.Roads)
                    if(!(plaza&&r.Kind=="square")&&x+radius>=r.Position.X&&x-radius<=r.Position.X+r.Width&&y+radius>=r.Position.Y&&y-radius<=r.Position.Y+r.Height)return false;
                return props.All(p=>Math.Pow(x-p.Position.X,2)+Math.Pow(y-p.Position.Y,2)>Math.Pow(radius+p.Radius+4,2));
            }
            // Market furniture may occupy the square, but not any overlapping through-street or avenue.
            // Keep the plan stable across phases: stalls are covered at night by the painter.
            foreach(var square in frame.Roads.Where(r=>r.Kind=="square")){
                var left=square.Position.X;var top=square.Position.Y;
                foreach(float x in new[]{left+12,left+26,left+square.Width-26,left+square.Width-12})
                    for(float y=top+24;y<top+square.Height-7;y+=18){
                        if(props.Count(p=>p.Kind.StartsWith("stall"))>=6)break;
                        if(Clear(x,y,6,true)){
                            var kind=((int)x+(int)y)%3==0?"stall_food":((int)x+(int)y)%3==1?"stall_cloth":"stall_goods";
                            props.Add(new(new(x,y),kind,6));
                        }
                    }
            }
            // Cosmetic props never become collision bodies. Keep entire ground footprint off roads and entrances.
            for(int y=16;y<frame.Height-10;y+=10)
            for(int x=14;x<frame.Width-10;x+=10)
            {
                uint h=unchecked(seed^(uint)x*73856093u^(uint)y*19349663u);h^=h>>13;h=unchecked(h*1274126177u);
                if(h%7!=0)continue;
                string kind=h%5==0?"tree":h%5==1?"shrub":h%5==2?"barrel":h%5==3?"crate":"stones";
                float r=kind=="tree"?6:4;
                if(Clear(x,y,r))props.Add(new(new(x,y),kind,r));
            }
            return Array.AsReadOnly(props.ToArray());
        }
    }
}
