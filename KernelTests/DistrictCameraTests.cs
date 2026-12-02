using System;
using HollowCrown.Client;
public static class DistrictCameraTests
{
    public static void Run()
    {
        int n=0;void Check(bool v,string label){n++;if(!v)throw new Exception("Camera: "+label);}
        foreach(var size in new[]{(950f,650f),(1110f,750f),(1590f,930f)})
        foreach(var focus in new[]{new RenderPoint(0,0),new RenderPoint(160,190),new RenderPoint(319,373)})
        {
            var a=DistrictCamera.Calculate(size.Item1,size.Item2,320,374,focus,false);
            var b=DistrictCamera.Calculate(size.Item1,size.Item2,320,374,focus,true);
            Check(a.Scale>=b.Scale,"follow scale");
            var point=a.ToScreen(focus);var back=a.ToWorld(point);
            Check(Math.Abs(back.X-focus.X)<.001f&&Math.Abs(back.Y-focus.Y)<.001f,"inverse");
            Check(point.X>=-.01f&&point.X<=size.Item1+.01f&&point.Y>=-.01f&&point.Y<=size.Item2+.01f,"hero visible");
            Check(b.Offset.X>=0&&b.Offset.Y>=0,"overview bounds");
            Check(b.Offset.X+320*b.Scale<=size.Item1+.01f&&b.Offset.Y+374*b.Scale<=size.Item2+.01f,"overview contains world");
        }
        var small=DistrictCamera.Calculate(1000,700,120,100,new RenderPoint(0,0),false);
        Check(small.Offset.X>=0&&small.Offset.Y>=0,"small world centered");
        bool reject=false;try{DistrictCamera.Calculate(0,1,1,1,new RenderPoint(),false);}catch(ArgumentOutOfRangeException){reject=true;}
        Check(reject,"invalid viewport");
        Console.WriteLine($"District camera checks: {n} passed");
    }
}
