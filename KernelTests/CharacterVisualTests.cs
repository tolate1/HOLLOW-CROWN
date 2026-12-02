using System;
using System.Linq;
using HollowCrown.Client;
public static class CharacterVisualTests
{
    public static void Run(){
        int n=0;void Check(bool v,string label){n++;if(!v)throw new Exception("Character art: "+label);}
        var roles=new[]{"farm","smith","bake","cleaner","guard","scribe","merchant","healer","wood","mason","priest","unemployed","child","retired"};
        foreach(var job in roles)for(int i=0;i<64;i++){
            var r=new ResidentFrame(default,job,"resident:"+i);
            var key=CharacterVisual.Sheet(r);Check(CharacterVisual.Roles.Contains(key)&&key.StartsWith(job),"role sheet");Check(key==CharacterVisual.Sheet(r),"stable identity");
        }
        Check(CharacterVisual.Height("child")<CharacterVisual.Height("hero"),"child scale");
        Check(Enumerable.Range(0,8).Select(i=>CharacterVisual.WalkFrame(i/8.0)).Distinct().Count()==8,"eight gait phases");
        var worker=new RoomOccupant(new ResidentFrame(default,"smith","test","work"),default,0,"hammer");
        Check(Enumerable.Range(0,4).Select(i=>CharacterVisual.WorkFrame(worker,i*CharacterVisual.WorkPeriod(worker.Work)/4)).Distinct().Count()==4,"four work phases");
        Check(CharacterVisual.WorkFrame(worker with {Work="idle"},1)==0,"idle");
        foreach(var work in new[]{"hammer","count","sort","bake","read"}){
            var o=worker with {Work=work};
            double period=CharacterVisual.WorkPeriod(work);
            Check(Enumerable.Range(0,4).Select(i=>CharacterVisual.WorkFrame(o,i*period/4)).Distinct().Count()==4,"all work poses "+work);
            Check(CharacterVisual.WorkFrame(o,0)!=CharacterVisual.WorkFrame(o,.55),"QA sample changes "+work);
        }
        Check(CharacterVisual.WorkPeriod("hammer")<CharacterVisual.WorkPeriod("read"),"different task rhythm");
        Check(CharacterVisual.WalkFrame(double.NaN)==0,"invalid time");
        for(int i=0;i<1000;i++){var time=i*.013;Check(CharacterVisual.WalkFrame(time) is >=1 and <=8,"walk range");Check(CharacterVisual.WorkFrame(worker,time) is >=9 and <=12,"work range");}
        Console.WriteLine($"Character visual checks: {n} passed");
    }
}
