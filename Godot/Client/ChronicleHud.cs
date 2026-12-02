using System;
using System.Linq;
using Newtonsoft.Json.Linq;
namespace HollowCrown.Client
{
    public sealed record ChronicleHud(string Location,string Realm,string Period,int Day,int Gold,int Health,int Hunger,int Fatigue,int Reputation,int Influence,int Population,int Treasury,int Unrest,string Condition)
    {
        public static ChronicleHud Project(JObject w)
        {
            var h=w["hero"];var s=w["settlements"].First(t=>(string)t["id"]==(string)h["location"]);
            var province=w["provinces"].First(t=>(string)t["id"]==(string)s["province"]);
            var realm=w["kingdoms"].First(t=>(string)t["id"]==(string)province["kingdom"]);
            var v=h["vitals"];int phase=Math.Clamp((int)w["phase"],0,3);
            string condition=(bool?)h["alive"]==false?"Хроника завершена":
                w["justice"]?["custody"] is JObject?"Под стражей":
                h["adventure"]?["encounter"] is JObject?"Столкновение":
                (string)h["legalStatus"]=="wanted"?"В розыске":
                h["shift"] is JObject?"Рабочая смена":"";
            return new((string)s["name"],(string)realm["name"],new[]{"Утро","День","Вечер","Ночь"}[phase],(int)w["day"],(int)h["gold"],(int)v["health"],(int)v["hunger"],(int)v["fatigue"],(int)h["reputation"],(int)h["politics"]["influence"],(int)s["population"],(int)s["treasury"],(int)s["unrest"],condition);
        }
    }
}
