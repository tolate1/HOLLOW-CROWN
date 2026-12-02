using System;
using System.Collections.Generic;
using Newtonsoft.Json.Linq;
using HollowCrown.Client;

public static class RenderProjectionTests
{
    public static void Run()
    {
        int n=0;void Check(bool v,string label){n++;if(!v)throw new Exception("Render projection: "+label);}
        var world=JObject.Parse(@"{""hero"":{""location"":""a"",""scene"":{""x"":4,""y"":6},""room"":null},""settlements"":[{""id"":""a"",""name"":""A"",""type"":""столица"",""x"":1,""y"":2},{""id"":""b"",""name"":""B"",""type"":""village"",""x"":3,""y"":5}],""roads"":[{""a"":""a"",""b"":""b""}]}");
        var map=RenderProjection.Map(world);
        Check(map.HeroLocation=="a"&&map.Towns.Count==2&&map.Roads.Count==1,"map shape");
        Check(map.Towns[1].Position==new RenderPoint(3,5)&&map.Roads[0].B=="b","position and road");
        world["settlements"][1]["x"]=900;world["hero"]["location"]="b";
        Check(map.HeroLocation=="a"&&map.Towns[1].Position.X==3,"map detached");
        Check(((IList<MapTown>)map.Towns).IsReadOnly,"town list read only");
        var district=JObject.Parse(@"{""width"":100,""height"":80,""buildings"":[{""x"":10,""y"":20,""w"":30,""h"":40,""stage"":0,""level"":2,""type"":""hall"",""label"":""Hall""}]}");
        var people=JArray.Parse(@"[{""x"":9,""y"":8,""job"":""smith"",""id"":""resident:0""}]");
        world["residents"]=JArray.Parse(@"[{""id"":""resident:0"",""role"":""adult""}]");
        world["hero"]["gear"]=JObject.Parse(@"{""equipped"":{""weapon"":null,""armor"":null}}");
        var view=RenderProjection.District(world,district,people);
        Check(!view.Indoor&&view.Hero==new RenderPoint(4,6)&&view.Width==100&&view.Height==80,"outdoor geometry");
        Check(view.Buildings[0].Level==2&&view.SettlementType=="village"&&view.SettlementId=="b"&&view.WorldSeed=="","landmark level and settlement identity");
        Check(view.Buildings[0].Stage==0&&view.Buildings[0].Width==30&&view.Residents[0].Position.X==9&&view.Stations.Count==0,"outdoor layers");
        Check(RenderProjection.ResolveTarget(view,new RenderPoint(20,25))==view.Buildings[0].Entrance,"click building uses entrance");
        Check(RenderProjection.ResolveTarget(view,new RenderPoint(5,7))==new RenderPoint(4,8),"open ground snap");
        people[0]["x"]=500;district["buildings"][0]["w"]=999;
        Check(view.Residents[0].Position.X==9&&view.Buildings[0].Width==30,"district detached");
        Check(view.Residents[0].Job=="smith"&&view.Residents[0].Role=="adult"&&view.HeroWeapon==null&&view.HeroArmor==null,"civilian identity and unarmed hero");
        world["hero"]["gear"]["equipped"]["weapon"]="staff";
        world["hero"]["room"]=JObject.Parse(@"{""x"":7,""y"":8}");
        var room=RenderProjection.District(world,JObject.Parse(@"{""width"":40,""height"":50,""stations"":[{""approach"":{""x"":1,""y"":2},""label"":""Bed"",""x"":4,""y"":5,""w"":12,""h"":8,""kind"":""bed""}]}"),people);
        Check(room.Indoor&&room.Hero==new RenderPoint(7,8)&&room.Stations[0].Label=="Bed","indoor geometry");
        Check(room.Stations[0].Position==new RenderPoint(4,5)&&room.Stations[0].Width==12&&room.Stations[0].Height==8&&room.Stations[0].Kind=="bed","furniture geometry");
        Check(RenderProjection.ResolveTarget(room,new RenderPoint(8,8))==room.Stations[0].Approach,"click furniture uses approach");
        Check(room.Buildings.Count==0&&room.Residents.Count==0,"indoor clears outdoor layers");
        Check(room.HeroWeapon=="staff"&&view.HeroWeapon==null,"equipped weapon projection detached");
        var raw=JObject.Parse(@"{""hero"":{""x"":1,""y"":2,""hp"":99,""weapon"":3},""enemy"":{""x"":4,""y"":5,""hp"":20,""type"":""scout"",""max"":30,""wind"":0.4},""stage"":2,""dodgeTime"":0.1,""attackWind"":0.2,""cool"":0.3,""facing"":1.5}");
        var fight=RenderProjection.Battle(raw);
        Check(fight.Hero.Hp==99&&fight.Hero.Weapon==3&&fight.Enemy.Type=="scout"&&fight.Enemy.Max==30,"combat actors");
        Check(fight.Stage==2&&fight.DodgeTime==.1f&&fight.AttackWind==.2f&&fight.Cool==.3f&&fight.Facing==1.5f&&fight.Enemy.Wind==.4f,"animation parameters");
        raw["hero"]["hp"]=1;Check(fight.Hero.Hp==99,"battle detached");
        Console.WriteLine($"Render projection checks: {n} passed");
    }
}
