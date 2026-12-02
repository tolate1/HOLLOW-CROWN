using System;
using System.Collections.Generic;
using System.Linq;
namespace HollowCrown.Client
{
    public sealed record ResidentLoop(ResidentFrame Resident,RenderPoint End,float Offset,float Speed,float Rest);
    public readonly record struct ResidentPose(RenderPoint Position,int Direction,bool Moving,int Frame);
    public static class DistrictLife
    {
        static uint Hash(string s){uint h=2166136261;foreach(char c in s??"")h=unchecked((h^c)*16777619u);return h;}
        public static bool Clear(DistrictFrame frame,RenderPoint p)
        {
            if(p.X<4||p.Y<4||p.X>frame.Width-4||p.Y>frame.Height-4)return false;
            return !frame.Buildings.Any(b=>p.X>=b.Position.X-2&&p.X<=b.Position.X+b.Width+2&&p.Y>=b.Position.Y-2&&p.Y<=b.Position.Y+b.Height+2);
        }
        public static IReadOnlyList<ResidentLoop> Plan(DistrictFrame frame,IReadOnlyList<DistrictProp> props)
        {
            if(frame.Indoor)return Array.Empty<ResidentLoop>();
            var result=new List<ResidentLoop>();var reserved=new List<(RenderPoint A,RenderPoint B)>();
            bool OnSegment(RenderPoint p,RenderPoint a,RenderPoint b)=>p.X>=Math.Min(a.X,b.X)-2&&p.X<=Math.Max(a.X,b.X)+2&&p.Y>=Math.Min(a.Y,b.Y)-2&&p.Y<=Math.Max(a.Y,b.Y)+2;
            foreach(var resident in frame.Residents.OrderBy(r=>r.Id,StringComparer.Ordinal)){
                var start=resident.Position;var h=Hash(resident.Id+":"+frame.ArtSeed);
                bool indoors=resident.Activity=="home"||resident.Activity=="church";
                bool working=resident.Activity=="work";
                float speed=resident.Job=="guard"?7:resident.Job=="child"?6:4.5f;
                float rest=working?3.5f:2.2f;
                int distance=resident.Job=="guard"?16:working?8:12;
                var end=start;
                if(!indoors&&frame.Phase!=3&&Clear(frame,start)){
                    for(int i=0;i<4;i++){
                        int dir=(int)((h+(uint)i)%4);
                        var delta=dir==0?new RenderPoint(2,0):dir==1?new RenderPoint(-2,0):dir==2?new RenderPoint(0,2):new RenderPoint(0,-2);
                        for(int d=2;d<=distance;d+=2){
                            var q=new RenderPoint(start.X+delta.X*d/2,start.Y+delta.Y*d/2);
                            if(!Clear(frame,q)||props.Any(p=>Math.Pow(p.Position.X-q.X,2)+Math.Pow(p.Position.Y-q.Y,2)<=Math.Pow(p.Radius+2,2))||
                               frame.Residents.Any(p=>p.Id!=resident.Id&&Math.Abs(p.Position.X-q.X)<3&&Math.Abs(p.Position.Y-q.Y)<3)||
                               reserved.Any(s=>OnSegment(q,s.A,s.B)))break;
                            end=q;
                        }
                        if(Math.Abs(end.X-start.X)+Math.Abs(end.Y-start.Y)>=4)break;
                        end=start;
                    }
                }
                if(end!=start)reserved.Add((start,end));
                result.Add(new(resident,end,(h%1000)/100f,speed,rest));
            }
            return Array.AsReadOnly(result.ToArray());
        }
        public static ResidentPose Sample(ResidentLoop loop,double time)
        {
            var a=loop.Resident.Position;var b=loop.End;
            var dx=b.X-a.X;var dy=b.Y-a.Y;var distance=Math.Abs(dx)+Math.Abs(dy);
            if(distance<.01f)return new(a,3,false,0);
            var travel=distance/loop.Speed;var cycle=2*(travel+loop.Rest);
            var t=(Math.Max(0,time)+loop.Offset)%cycle;
            bool reverse=t>=travel+loop.Rest;
            var local=reverse?t-travel-loop.Rest:t;
            bool moving=local<travel;
            float fraction=(float)Math.Min(1,local/travel);if(reverse)fraction=1-fraction;
            int dir=dx!=0?(dx>0?0:1):(dy>0?3:2);
            if(reverse)dir=dir==0?1:dir==1?0:dir==2?3:2;
            return new(new(a.X+dx*fraction,a.Y+dy*fraction),dir,moving,moving?CharacterVisual.WalkFrame(local):0);
        }
    }
}
