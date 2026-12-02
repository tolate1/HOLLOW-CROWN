using System;
namespace HollowCrown.Client
{
    public static class CharacterVisual
    {
        public const int CellWidth=40,CellHeight=56,Columns=13,Directions=4;
        public static readonly string[] Roles={"farm","farm_alt","smith","bake","cleaner","guard","scribe","merchant","merchant_alt","healer","wood","mason","priest","unemployed","unemployed_alt","child","retired","hero"};
        static uint Hash(string s){uint h=2166136261;foreach(char c in s??"")h=unchecked((h^c)*16777619u);return h;}
        public static string Sheet(ResidentFrame resident)
        {
            string job=resident.Job??"unemployed";
            if(Array.IndexOf(Roles,job)<0||job.EndsWith("_alt")||job=="hero")job="unemployed";
            if((Hash(resident.Id)&1)==1&&job is "farm" or "unemployed" or "merchant")job+="_alt";
            return job;
        }
        public static float Height(string job)=>job=="child"?16:job=="retired"?20:23;
        public static int WalkFrame(double time)=>!double.IsFinite(time)?0:1+(int)(Math.Max(0,time)%1.0*8);
        public static double WorkPeriod(string work)=>work switch {"hammer"=>.8,"count"=>1.2,"sort"=>1.4,"bake"=>1.6,"read"=>2.0,_=>1.0};
        public static int WorkFrame(RoomOccupant o,double time)=>o.Work=="idle"||!double.IsFinite(time)?0:9+(int)((Math.Max(0,time)/WorkPeriod(o.Work)+(Hash(o.Resident.Id)%97)/97.0)%1.0*4);
    }
}
