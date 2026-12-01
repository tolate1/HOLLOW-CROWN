using System;
using HollowCrown.Client;

public static class CombatInputTests
{
    public static void Run()
    {
        int n=0;
        void Check(bool value,string label){n++;if(!value)throw new Exception("Combat input: "+label);}
        var input=new CombatInputBuffer();
        Check(!input.TryTakeStep(out _),"empty buffer");
        input.Sample(.01,false,true,false,true,true,false);
        Check(!input.TryTakeStep(out _),"substep retained");
        input.Sample(.015,false,true,false,true,false,false);
        Check(input.TryTakeStep(out var a)&&a.Attack&&!a.Dodge&&a.X==1&&a.Y==1&&a.Delta==.025,"short tap survives render frames");
        Check(!input.TryTakeStep(out _),"one step only");
        input.Sample(.05,true,true,true,true,true,true);
        Check(input.TryTakeStep(out a)&&a.Attack&&a.Dodge&&a.X==0&&a.Y==0,"opposing directions cancel");
        Check(input.TryTakeStep(out a)&&!a.Attack&&!a.Dodge,"edges consumed once");
        input.Sample(.025,false,false,false,false,true,true);
        Check(input.TryTakeStep(out a)&&!a.Attack&&!a.Dodge,"held keys do not repeat");
        input.Sample(0,false,false,false,false,false,false);
        input.Sample(.025,true,false,true,false,true,true);
        Check(input.TryTakeStep(out a)&&a.Attack&&a.Dodge&&a.X==-1&&a.Y==-1,"release then re-press");
        input.QueueAttack();input.QueueDodge();
        input.Sample(.025,false,false,false,false,true,true);
        Check(input.TryTakeStep(out a)&&a.Attack&&a.Dodge,"button pulses while keyboard held");
        input.Sample(10,false,false,false,false,false,false);
        int steps=0;while(input.TryTakeStep(out _))steps++;
        Check(steps>=3&&steps<=4,"backlog bounded at 100ms (floating point)");
        input.Reset();input.QueueAttack();input.Sample(.01,false,false,false,false,true,true);
        input.Reset();Check(!input.TryTakeStep(out _),"reset clears pending time");
        input.Sample(.025,false,false,false,false,false,false);
        Check(input.TryTakeStep(out a)&&!a.Attack&&!a.Dodge,"reset clears pulses");
        input.Sample(.025,false,false,false,false,true,true);
        Check(input.TryTakeStep(out a)&&a.Attack&&a.Dodge,"fresh battle accepts first press");
        bool rejected=false;try{input.Sample(double.NaN,false,false,false,false,false,false);}catch(ArgumentOutOfRangeException){rejected=true;}
        Check(rejected,"invalid delta rejected");
        Console.WriteLine($"Combat input checks: {n} passed");
    }
}
