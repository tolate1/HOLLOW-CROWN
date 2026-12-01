using System;
using System.Collections.Generic;

namespace HollowCrown.Client
{
    public enum ViewMode { Map, District, Battle }

    // Presentation only. The kernel commits the hero's actual location before playback.
    public sealed class NavigationState<T>
    {
        public const double WalkStepSeconds=.035;
        public const int MaxStepsPerFrame=4;
        readonly Queue<T> route=new();
        double elapsed;
        public ViewMode Mode { get; private set; }=ViewMode.Map;
        public string CanvasMode=>Mode switch { ViewMode.Map=>"map", ViewMode.District=>"district", ViewMode.Battle=>"battle", _=>throw new InvalidOperationException() };
        public bool IsWalking=>route.Count>0;
        public bool CanNavigate=>Mode!=ViewMode.Battle&&!IsWalking;
        public bool CanSave=>!IsWalking;
        public bool CanWalk=>Mode==ViewMode.District&&CanNavigate;
        public bool TrySetMode(ViewMode target)
        {
            if(target!=ViewMode.Map&&target!=ViewMode.District)throw new ArgumentOutOfRangeException(nameof(target));
            if(!CanNavigate)return false;
            Mode=target;return true;
        }
        public void OnAction(string method,bool locationChanged)
        {
            if(!CanNavigate)throw new InvalidOperationException("Action during playback or battle");
            if(method=="walk"||method=="enter"||method=="leave")Mode=ViewMode.District;
            if(locationChanged)Mode=ViewMode.Map;
        }
        public void BeginBattle()
        {
            if(!CanNavigate)throw new InvalidOperationException("Cannot enter battle now");
            Mode=ViewMode.Battle;
        }
        public void EndBattle()
        {
            if(Mode!=ViewMode.Battle)throw new InvalidOperationException("No battle to end");
            Mode=ViewMode.District;
        }
        public bool StartRoute(IEnumerable<T> points,out T first)
        {
            if(!CanWalk)throw new InvalidOperationException("Cannot walk now");
            if(points==null)throw new ArgumentNullException(nameof(points));
            // Enumerate before touching live playback, so an invalid route is not partially queued.
            var pending=new Queue<T>(points);
            first=default;
            if(pending.Count==0)return false;
            foreach(var p in pending)route.Enqueue(p);
            elapsed=0;first=route.Peek();return true;
        }
        public bool Advance(double delta,out T point)
        {
            if(!double.IsFinite(delta)||delta<0)throw new ArgumentOutOfRangeException(nameof(delta));
            point=default;
            if(!IsWalking)return false;
            elapsed=Math.Min(WalkStepSeconds*MaxStepsPerFrame,elapsed+delta);
            int steps=0;
            while(IsWalking&&steps<MaxStepsPerFrame&&elapsed+1e-10>=WalkStepSeconds)
            {
                elapsed=Math.Max(0,elapsed-WalkStepSeconds);
                point=route.Dequeue();steps++;
            }
            if(!IsWalking)elapsed=0;
            return steps>0;
        }
    }
}
