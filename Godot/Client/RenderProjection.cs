using System;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json.Linq;

namespace HollowCrown.Client
{
    // Values crossing the renderer boundary contain no mutable JSON and no engine objects.
    public readonly record struct RenderPoint(float X,float Y);
    public sealed record MapTown(string Id,string Name,string Type,RenderPoint Position);
    public sealed record MapRoad(string A,string B);
    public sealed record MapFrame(string HeroLocation,IReadOnlyList<MapTown> Towns,IReadOnlyList<MapRoad> Roads);
    public sealed record BuildingFrame(RenderPoint Position,float Width,float Height,int? Stage,string Type,string Label,RenderPoint Entrance,int Level=1);
    public sealed record StreetFrame(string Kind,IReadOnlyList<RenderPoint> Points);
    public sealed record PlazaFrame(RenderPoint Position,float Width,float Height);
    public sealed record ResidentFrame(RenderPoint Position,string Job,string Id,string Role);
    public sealed record StationFrame(RenderPoint Approach,string Label,RenderPoint Position,float Width,float Height,string Kind);
    public sealed record DistrictFrame(float Width,float Height,bool Indoor,RenderPoint Hero,IReadOnlyList<BuildingFrame> Buildings,IReadOnlyList<ResidentFrame> Residents,IReadOnlyList<StationFrame> Stations,int Phase,int Dirt,IReadOnlyList<StreetFrame> Streets,PlazaFrame Plaza,string HeroWeapon,string HeroArmor,string SettlementType="",string SettlementId="",string WorldSeed="");
    public sealed record FighterFrame(RenderPoint Position,int Hp,int Weapon,string Type,int Max,float Wind);
    public sealed record BattleFrame(FighterFrame Hero,FighterFrame Enemy,int Stage,float DodgeTime,float AttackWind,float Cool,float Facing);

    public static class RenderProjection
    {
        public static RenderPoint Point(JToken p)=>new((float)p["x"],(float)p["y"]);
        static IReadOnlyList<T> Freeze<T>(IEnumerable<T> values)=>Array.AsReadOnly(values.ToArray());
        public static MapFrame Map(JObject world)
        {
            var towns=Freeze(world["settlements"].Select(t=>new MapTown((string)t["id"],(string)t["name"],(string)t["type"],Point(t))));
            var roads=Freeze(world["roads"].Select(r=>new MapRoad((string)r["a"],(string)r["b"])));
            return new MapFrame((string)world["hero"]["location"],towns,roads);
        }
        public static DistrictFrame District(JObject world,JObject district,JArray residents)
        {
            var hero=world["hero"];bool indoor=hero["room"] is JObject;
            var buildings=indoor?Array.Empty<BuildingFrame>() as IReadOnlyList<BuildingFrame>:
                Freeze(district["buildings"].Select(b=>{var f=b["footprint"]??b;var e=b["entrance"];return new BuildingFrame(Point(f),(float)f["w"],(float)f["h"],(int?)b["stage"],(string)b["type"],(string)b["label"],e==null?new RenderPoint((float)b["x"]+28,(float)b["y"]+52):Point(e),(int?)b["level"]??1);}));
            var roles=(world["residents"] as JArray??new JArray()).ToDictionary(p=>(string)p["id"],p=>(string)p["role"]??"adult");
            var people=indoor?Array.Empty<ResidentFrame>() as IReadOnlyList<ResidentFrame>:Freeze((residents??new JArray()).Select(p=>{var id=(string)p["id"]??"";return new ResidentFrame(Point(p),(string)p["job"]??"",id,roles.TryGetValue(id,out var role)?role:"adult");}));
            var stations=indoor?Freeze((district["stations"] as JArray??new JArray()).Select(s=>new StationFrame(Point(s["approach"]),(string)s["label"],Point(s),(float)s["w"],(float)s["h"],(string)s["kind"]))):Array.Empty<StationFrame>() as IReadOnlyList<StationFrame>;
            var streets=indoor?Array.Empty<StreetFrame>() as IReadOnlyList<StreetFrame>:Freeze((district["streets"] as JArray??new JArray()).Select(r=>new StreetFrame((string)r["kind"],Freeze(r["points"].Select(Point)))));
            var pz=district["plaza"] as JObject;var plaza=pz==null?null:new PlazaFrame(Point(pz),(float)pz["w"],(float)pz["h"]);
            return new DistrictFrame((float)district["width"],(float)district["height"],indoor,Point(indoor?hero["room"]:hero["scene"]),buildings,people,stations,(int?)world["phase"]??0,(int?)world["settlements"]?.FirstOrDefault(s=>(string)s["id"]==(string)hero["location"])?["dirt"]??0,streets,plaza,(string)hero["gear"]?["equipped"]?["weapon"],(string)hero["gear"]?["equipped"]?["armor"],(string)world["settlements"]?.FirstOrDefault(s=>(string)s["id"]==(string)hero["location"])?["type"]??"",(string)hero["location"]??"",(string)world["seed"]??"");
        }
        public static RenderPoint ResolveTarget(DistrictFrame frame,RenderPoint point)
        {
            bool Inside(RenderPoint p,float w,float h)=>point.X>=p.X&&point.X<=p.X+w&&point.Y>=p.Y&&point.Y<=p.Y+h;
            if(frame.Indoor){var station=frame.Stations.FirstOrDefault(s=>Inside(s.Position,s.Width,s.Height));if(station!=null)return station.Approach;}
            else {var building=frame.Buildings.Where(b=>Inside(b.Position,b.Width,b.Height)).OrderByDescending(b=>b.Position.Y+b.Height).FirstOrDefault();if(building!=null)return building.Entrance;}
            return new RenderPoint(2*MathF.Round(point.X/2),2*MathF.Round(point.Y/2));
        }
        public static BattleFrame Battle(JObject frame)
        {
            var h=frame["hero"];var e=frame["enemy"];
            return new BattleFrame(
                new FighterFrame(Point(h),(int)h["hp"],(int)h["weapon"],null,0,0),
                new FighterFrame(Point(e),(int)e["hp"],0,(string)e["type"],(int)e["max"],(float)e["wind"]),
                (int)frame["stage"],(float)frame["dodgeTime"],(float)frame["attackWind"],(float)frame["cool"],(float)frame["facing"]);
        }
    }
}
