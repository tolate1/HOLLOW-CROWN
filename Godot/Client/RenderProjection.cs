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
    public sealed record BuildingFrame(RenderPoint Position,float Width,float Height,int? Stage,string Type,string Label);
    public sealed record StationFrame(RenderPoint Approach,string Label,RenderPoint Position,float Width,float Height,string Kind);
    public sealed record DistrictFrame(float Width,float Height,bool Indoor,RenderPoint Hero,IReadOnlyList<BuildingFrame> Buildings,IReadOnlyList<RenderPoint> Residents,IReadOnlyList<StationFrame> Stations,int Phase,int Dirt);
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
                Freeze(district["buildings"].Select(b=>new BuildingFrame(Point(b),(float)b["w"],(float)b["h"],(int?)b["stage"],(string)b["type"],(string)b["label"])));
            var people=indoor?Array.Empty<RenderPoint>() as IReadOnlyList<RenderPoint>:Freeze((residents??new JArray()).Select(Point));
            var stations=indoor?Freeze((district["stations"] as JArray??new JArray()).Select(s=>new StationFrame(Point(s["approach"]),(string)s["label"],Point(s),(float)s["w"],(float)s["h"],(string)s["kind"]))):Array.Empty<StationFrame>() as IReadOnlyList<StationFrame>;
            return new DistrictFrame((float)district["width"],(float)district["height"],indoor,Point(indoor?hero["room"]:hero["scene"]),buildings,people,stations,(int?)world["phase"]??0,(int?)world["settlements"]?.FirstOrDefault(s=>(string)s["id"]==(string)hero["location"])?["dirt"]??0);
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
