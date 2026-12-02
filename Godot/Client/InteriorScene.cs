using System;
using System.Collections.Generic;
using System.Linq;
namespace HollowCrown.Client
{
    public sealed record RoomLamp(RenderPoint Position,float Radius,float Power,string Kind);
    public sealed record RoomOccupant(ResidentFrame Resident,RenderPoint Stand,int Direction,string Work="idle");
    public static class InteriorScene
    {
        public static IReadOnlyList<RoomLamp> Lamps(DistrictFrame frame)
        {
            if(!frame.Indoor)return Array.Empty<RoomLamp>();
            var result=new List<RoomLamp>{new(new(frame.Width*.20f,13),38,.64f,"candle"),new(new(frame.Width*.80f,13),38,.64f,"candle")};
            foreach(var s in frame.Stations.Where(s=>s.Kind is "oven" or "anvil" or "altar"))
                result.Add(new(new(s.Position.X+s.Width/2,s.Position.Y+s.Height*.55f),s.Kind=="altar"?38:47,s.Kind=="altar"?.50f:.82f,s.Kind=="altar"?"candle":"hearth"));
            return Array.AsReadOnly(result.ToArray());
        }
        public static float Ambient(int phase)=>phase switch{0=>.20f,1=>.10f,2=>.31f,3=>.49f,_=>throw new ArgumentOutOfRangeException(nameof(phase))};
        public static float Intensity(RoomLamp lamp,int phase,double time)
        {
            var cycle=double.IsFinite(time)?time:0;
            float day=phase==0?.62f:phase==1?.38f:phase==2?.85f:1;
            return lamp.Power*day*(.94f+.06f*MathF.Sin((float)(cycle%1000)*5+lamp.Position.X*.27f));
        }
        public static string WorkKind(ResidentFrame r,StationFrame s)=>r.Activity!="work"?"idle":(r.Job,s.Kind) switch{
            ("smith","anvil")=>"hammer",("bake","oven")=>"bake",("scribe","shelf" or "table")=>"read",("merchant","counter")=>"count",("farm" or "wood" or "mason" or "bake","counter" or "crate")=>"sort",_=>"idle"};
        public static float WorkMotion(RoomOccupant o,double time)=>o.Work=="idle"||!double.IsFinite(time)?0:(.5f+.5f*MathF.Sin((float)(time%1000)*(o.Work=="hammer"?9:4)+o.Stand.X*.13f));
        public static IReadOnlyList<RoomOccupant> Occupants(DistrictFrame frame)
        {
            if(!frame.Indoor||frame.RoomOccupants==null)return Array.Empty<RoomOccupant>();
            var result=new List<RoomOccupant>();var candidates=frame.RoomOccupants.Where(r=>!string.IsNullOrEmpty(r.Id)).GroupBy(r=>r.Id).Select(g=>g.First()).OrderBy(r=>r.Id,StringComparer.Ordinal).ToList();
            bool Free(RenderPoint p)=>p.X>=8&&p.Y>=16&&p.X<=frame.Width-8&&p.Y<=frame.Height-8&&
                frame.Stations.All(s=>!(p.X>=s.Position.X-4&&p.X<=s.Position.X+s.Width+4&&p.Y>=s.Position.Y-4&&p.Y<=s.Position.Y+s.Height+4)&&Math.Abs(p.X-s.Approach.X)+Math.Abs(p.Y-s.Approach.Y)>12)&&
                (frame.Walls??Array.Empty<RoomWall>()).All(s=>!(p.X>=s.Position.X-4&&p.X<=s.Position.X+s.Width+4&&p.Y>=s.Position.Y-4&&p.Y<=s.Position.Y+s.Height+4))&&
                (frame.Fixtures??Array.Empty<RoomFixture>()).All(s=>!(p.X>=s.Position.X-4&&p.X<=s.Position.X+s.Width+4&&p.Y>=s.Position.Y-4&&p.Y<=s.Position.Y+s.Height+4))&&
                Math.Abs(p.X-frame.Exit.X)+Math.Abs(p.Y-frame.Exit.Y)>16&&result.All(r=>Math.Abs(p.X-r.Stand.X)+Math.Abs(p.Y-r.Stand.Y)>16);
            foreach(var s in frame.Stations){
                if(candidates.Count==0||result.Count>=2)break;
                var points=new[]{new RenderPoint(s.Position.X+s.Width+10,s.Position.Y+s.Height),new RenderPoint(s.Position.X-10,s.Position.Y+s.Height),new RenderPoint(s.Position.X+8,s.Position.Y+s.Height+12)};
                var stand=points.FirstOrDefault(Free);if(stand==default)continue;
                var worker=candidates.OrderBy(r=>WorkKind(r,s)=="idle"?1:0).ThenBy(r=>r.Id,StringComparer.Ordinal).First();
                result.Add(new(worker,stand,stand.X>s.Position.X+s.Width/2?1:0,WorkKind(worker,s)));candidates.Remove(worker);
            }
            return Array.AsReadOnly(result.ToArray());
        }
    }
}
