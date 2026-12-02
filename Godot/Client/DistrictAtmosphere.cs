using System;
using System.Collections.Generic;
namespace HollowCrown.Client
{
    public readonly record struct SmokeSource(RenderPoint Position,float Offset,float Rate);
    public readonly record struct SmokeParticle(RenderPoint Position,float Radius,float Alpha);
    public static class DistrictAtmosphere
    {
        public const int SourceLimit=12,ParticlesPerSource=5;
        public static IReadOnlyList<SmokeSource> Plan(DistrictFrame frame)
        {
            var result=new List<SmokeSource>();
            if(frame.Indoor)return result;
            foreach(var b in frame.Buildings){
                if(result.Count>=SourceLimit)break;
                if(b.Stage!=3||!(b.Type=="forge"||b.Type=="inn"||b.Type=="house"||b.Type=="bakery"))continue;
                // Align to actual sprite chimney anchors, in world units.
                float x=b.Type=="inn"?11:b.Type=="bakery"?42:41;
                float y=b.Type=="bakery"?3:4;
                result.Add(new(new(b.Position.X+x,b.Position.Y+y),(b.Position.X*.173f+b.Position.Y*.137f)%5,b.Type=="forge"?1.2f:.75f));
            }
            return Array.AsReadOnly(result.ToArray());
        }
        public static SmokeParticle Sample(SmokeSource source,int index,double time)
        {
            float t=(float)((Math.Max(0,time)*source.Rate+source.Offset+index/(double)ParticlesPerSource)%1);
            return new(new(source.Position.X+t*11+MathF.Sin(t*5+source.Offset)*t*2,source.Position.Y-t*16),1.2f+t*3.2f,MathF.Sin(t*MathF.PI)*.17f);
        }
    }
}
