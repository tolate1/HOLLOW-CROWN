using System;

namespace HollowCrown.Client
{
    // UI-thread input sampler. Kernel time advances in fixed steps, independent of render FPS.
    public readonly record struct CombatInputFrame(double Delta,int X,int Y,bool Attack,bool Dodge);
    public sealed class CombatInputBuffer
    {
        public const double StepSeconds=.025;
        public const double MaxBacklog=.1;
        double accumulated;
        bool attack, dodge, attackHeld, dodgeHeld;
        int x,y;
        public void Reset()
        {
            accumulated=0;attack=dodge=attackHeld=dodgeHeld=false;x=y=0;
        }
        public void QueueAttack()=>attack=true;
        public void QueueDodge()=>dodge=true;
        public void Sample(double delta,bool left,bool right,bool up,bool down,bool pressed,bool evade)
        {
            if(!double.IsFinite(delta)||delta<0)throw new ArgumentOutOfRangeException(nameof(delta));
            attack|=pressed&&!attackHeld;dodge|=evade&&!dodgeHeld;
            attackHeld=pressed;dodgeHeld=evade;
            x=(right?1:0)-(left?1:0);y=(down?1:0)-(up?1:0);
            accumulated=Math.Min(MaxBacklog,accumulated+delta);
        }
        public bool TryTakeStep(out CombatInputFrame frame)
        {
            if(accumulated<StepSeconds){frame=default;return false;}
            accumulated-=StepSeconds;
            frame=new CombatInputFrame(StepSeconds,x,y,attack,dodge);
            attack=dodge=false;
            return true;
        }
    }
}
