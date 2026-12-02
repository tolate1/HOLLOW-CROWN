using Godot;
using System;
using System.Linq;
using System.Collections.Generic;
using HollowCrown.Client;

// Presentation only. All solid silhouettes stay inside authoritative navigation footprints.
public partial class MapCanvas
{
    static int Grain(int x,int y,int salt=0) { unchecked { uint n=(uint)(x*73856093 ^ y*19349663 ^ salt*83492791); n^=n>>13;n*=1274126177u;return (int)((n^(n>>16))&0x7fffffffu); } }
    void Tile(float x,float y,float w,float h,string color) { if(w>0&&h>0)Block(Rect(x,y,w,h),color); }
    void Stroke(float x,float y,float xx,float yy,string color,float width=1) => DrawLine(At(new Vector2(x,y)),At(new Vector2(xx,yy)),C(color),Math.Max(1,width*zoom));
    void Shape(string color,params Vector2[] points)=>DrawColoredPolygon(points.Select(At).ToArray(),C(color));
    void DrawChart(IReadOnlyList<MapTown> towns,Dictionary<string,Vector2> pos,float x,float y,float right,float bottom)
    {
        Tile(x,y,right-x,bottom-y,"4a5340");
        for(int j=(int)y;j<bottom;j+=3)for(int i=(int)x;i<right;i+=4)
        {
            int n=Grain(i,j,7)%100;
            if(n<17)Tile(i,j,2,1,n<8?"56604a":"414b39");
        }
        foreach(var r in map.Roads)
        {
            if(!pos.TryGetValue(r.A,out var a)||!pos.TryGetValue(r.B,out var b))continue;
            DrawLine(At(a),At(b),C("30392f"),4,true);
            DrawLine(At(a),At(b),C("aaa080"),1.5f,true);
        }
        var occupied=new List<Rect2>();
        var font=ThemeDB.FallbackFont;
        foreach(var t in towns.OrderByDescending(t=>t.Id==map.HeroLocation).ThenByDescending(t=>t.Type=="столица").ThenBy(t=>t.Id,StringComparer.Ordinal))
        {
            var p=At(P(t.Position));bool hero=t.Id==map.HeroLocation,capital=t.Type=="столица";float r=capital?6:3;
            DrawCircle(p,r+2,C("282d25"));
            if(capital)DrawRect(new Rect2(p-new Vector2(r,r),new Vector2(2*r,2*r)),C("c7b38a"));
            else DrawCircle(p,r,C("aab28b"));
            if(hero)DrawArc(p,r+5,0,Mathf.Tau,32,C("e9c68a"),2,true);
            var extent=font.GetStringSize(t.Name,HorizontalAlignment.Left,-1,12);
            foreach(var delta in new[]{new Vector2(10,-6),new Vector2(-extent.X-10,-6),new Vector2(8,15),new Vector2(-extent.X/2,-15)})
            {
                var origin=p+delta;var bounds=new Rect2(origin-new Vector2(2,12),new Vector2(extent.X+4,16));
                if(bounds.Position.X<0||bounds.Position.Y<0||bounds.End.X>Size.X||bounds.End.Y>Size.Y||occupied.Any(z=>z.Intersects(bounds)))continue;
                DrawRect(bounds,new Color(.12f,.15f,.12f,.83f));TextAt(origin,t.Name,12,hero?C("f0cf93"):C("e2d9bf"));occupied.Add(bounds);break;
            }
        }
    }
    void Ground(float w,float h)
    {
        Tile(0,0,w,h,district.SettlementType=="столица"?"666551":district.SettlementType=="деревня"?"505e42":"596048");
        DrawTerrainPatches(w,h);
        for(int y=0;y<h;y+=3)for(int x=0;x<w;x+=3)
        {
            int v=Grain(x,y,13)%100;
            if(v<24)Tile(x,y,Math.Min(2,w-x),Math.Min(1,h-y),v<8?"45533c":"687252");
        }
        foreach(var road in district.Streets)
        {
            var points=road.Points.Select(p=>At(P(p))).ToArray();if(points.Length<2)continue;
            float width=road.Kind=="main"?12:road.Kind=="lane"?9:5;
            DrawPolyline(points,C("4b493b"),(width+3)*zoom,true);
            DrawPolyline(points,C(road.Kind=="main"?"998b6f":"85795d"),width*zoom,true);
            for(int i=1;i<road.Points.Count;i++)
            {
                var a=P(road.Points[i-1]);var b=P(road.Points[i]);var delta=b-a;float len=delta.Length();if(len<1)continue;
                var dir=delta/len;var normal=new Vector2(-dir.Y,dir.X);
                for(float t=2;t<len;t+=3)
                {
                    int hash=Grain((int)(a.X+dir.X*t),(int)(a.Y+dir.Y*t),19);
                    var p=a+dir*t+normal*((hash%5)-2)*(width/7);
                    if(road.Kind=="main")
                    {
                        for(int lane=-1;lane<=1;lane++)
                        {
                            var q=a+dir*(t+(lane%2)*.7f)+normal*lane*3;
                            Tile(q.X-1,q.Y-.6f,2.4f,1.3f,hash%3==lane+1?"a99b80":"81765e");
                            Tile(q.X-1,q.Y-.7f,1.5f,.5f,"b5a68b");
                        }
                    }
                    else {Tile(p.X,p.Y,1+(hash%2),1,hash%2==0?"a09275":"72654d");Tile(p.X+.5f,p.Y+1.5f,1,1,"817458");}
                }
            }
        }
        if(district.Plaza!=null)
        {
            var p=district.Plaza;float x=p.Position.X,y=p.Position.Y;
            Tile(x,y,p.Width,p.Height,"928871");
            for(int j=1;j<p.Height-1;j+=3)for(int i=1;i<p.Width-2;i+=5)Tile(x+i,y+j,3,2,Grain(i,j)%2==0?"a79a7f":"7b735e");
        }
        // Ground vegetation is decorative and never creates new collision obstacles.
        for(int y=5;y<h-5;y+=11)for(int x=5;x<w-5;x+=9)
        {
            if(Grain(x,y,54)%6!=0||district.Buildings.Any(b=>x>=b.Position.X-4&&x<=b.Position.X+b.Width+4&&y>=b.Position.Y-4&&y<=b.Position.Y+b.Height+4))continue;
            bool roadside=district.Streets.Any(r=>r.Points.Zip(r.Points.Skip(1),(a,b)=>{var aa=P(a);var dd=P(b)-aa;return (new Vector2(x,y)-(aa+dd*Math.Clamp((new Vector2(x,y)-aa).Dot(dd)/Math.Max(1,dd.LengthSquared()),0,1))).Length()<9;}).Any(v=>v));
            if(!roadside){Tile(x,y,2,2,"414e38");Tile(x-1,y-1,2,1,"788158");Tile(x+1,y-2,1,2,"68784a");}
        }
        // Dirt follows the simulation, not an unrelated decorative random value.
        for(int i=0;i<Math.Clamp(district.Dirt,0,100)/3;i++)
        {
            if(district.Streets.Count==0)break;
            var road=district.Streets[i%district.Streets.Count];if(road.Points.Count==0)continue;var p=road.Points[(i*3)%road.Points.Count];
            float x=Math.Clamp(p.X+2*((i%5)-2),4,w-6),y=Math.Clamp(p.Y+2*((i%3)-1),4,h-6);
            Tile(x,y,2,1,"544a37");
        }
    }
    void Window(float x,float y,bool stone,bool lit)
    {
        Tile(x-1,y-1,7,9,stone?"b5b19a":"74563c");
        Tile(x,y,5,7,"303b37");
        Tile(x+1,y+1,3,5,lit?"d6ad65":"627d74");
        Tile(x+2,y,1,7,"49473a");Tile(x,y+3,5,1,"49473a");
        Tile(x-1,y+7,7,1,"beb092");
    }
    void Building(BuildingFrame b)
    {
        float x=b.Position.X,y=b.Position.Y,w=b.Width,h=b.Height;
        int stage=b.Stage??3;string type=b.Type??"";
        if(stage==0)
        {
            Tile(x+3,y+3,w-6,h-6,"62634a");Tile(x+6,y+6,w-12,h-12,"787052");
            // Low garden / fallow plot, not another solid building silhouette.
            for(int row=0;row<3;row++){float yy=y+9+row*8;Tile(x+8,yy,w-16,2,"535b3d");for(int k=10;k<w-10;k+=6)if(Grain((int)x+k,(int)yy)%3!=0)Tile(x+k,yy-1,2,3,"858657");}
            for(int i=4;i<w-3;i+=8)for(int j=4;j<h-3;j+=7)if(Grain((int)x+i,(int)y+j)%3==0)Tile(x+i,y+j,2,1,"a0926e");
            for(int i=5;i<w-4;i+=8){Tile(x+i,y+3,1,2,"97866a");Tile(x+i,y+h-5,1,2,"97866a");}
            return;
        }
        // Distinct footprints within the stable navigation lot. The door anchor never moves.
        float entranceX=b.Entrance.X;
        // Approach is stable; the visible footprint may be smaller and staggered.
        float entryBottom=y+h;
        Tile(entranceX-5,entryBottom,10,Math.Max(0,b.Entrance.Y-entryBottom+1),"93856a");
        if(type=="market"&&stage==3)
        {
            Tile(x,y,w,h,"77735a");Tile(x+2,y+2,w-4,h-4,"9c8c69");
            float sw=(w-9)/2;
            for(int stall=0;stall<2;stall++)
            {
                float xx=x+3+stall*(sw+3),yy=y+3+(stall%2)*4;
                Tile(xx+1,yy+3,sw,h*.44f,"574c37");
                for(int stripe=0;stripe<6;stripe++)Tile(xx+stripe*sw/6,yy,sw/6+0.1f,h*.27f,(stripe+stall)%2==0?"b9a372":"8d654b");
                Tile(xx,yy+h*.27f,sw,2,"6b5339");Tile(xx+2,yy+h*.38f,sw-4,5,"9b774f");
                for(int k=0;k<3;k++)Tile(xx+3+k*4,yy+h*.39f,3,3,k%2==0?"c0aa71":"757d4d");
                Tile(xx+1,yy+h*.30f,1,h*.20f,"554736");Tile(xx+sw-2,yy+h*.30f,1,h*.20f,"554736");
            }
            Tile(entranceX-5,y+h-9,10,9,"a89a7b");
            return;
        }
        if(type=="sanitation"&&stage==3)
        {
            Tile(x,y,w,h,"6a634a");Tile(x+2,y+2,w-4,h-4,"83765a");
            float sw=w*.50f;
            Tile(x+2,y+3,sw,h*.50f,"b6a17b");Tile(x+1,y+1,sw+2,h*.25f,"6f694c");
            for(int i=1;i<sw;i+=4)Tile(x+1+i,y+2,1,h*.20f,"504d38");
            Tile(x+5,y+h*.35f,6,6,"534433");Tile(x+w-12,y+6,8,7,"796042");Tile(x+w-11,y+7,6,2,"b29864");
            Tile(x+w-10,y+17,6,8,"64503b");for(int i=0;i<3;i++)Tile(x+w-9+i*2,y+18,1,6,"9b7a50");
            Tile(entranceX-5,y+h-10,10,10,"9a8b6c");return;
        }
        if(type=="farm")
        {
            Tile(x,y,w,h,"62583f");
            for(float yy=y+3;yy<y+h-12;yy+=5){Tile(x+2,yy,w-4,2,"8b8050");for(float xx=x+4;xx<x+w-3;xx+=5)Tile(xx,yy-1,2,2,"a39a61");}
            Tile(entranceX-6,y+h-12,12,10,"8b7654");Tile(entranceX-3,y+h-9,6,9,"514332");
            return;
        }
        if(stage==3&&DrawLandmark(b))return;
        // The visible roof, wall, steps and door share the existing collision box.
        Tile(x+2,y+3,w-2,h-3,"35382e");
        bool stone=new[]{"castle","church","mint","court","jail","treasury","library","academy"}.Contains(type);
        bool civic=new[]{"hall","elder","guild","inn","credit"}.Contains(type);
        bool util=new[]{"forge","warehouse","sanitation","farm","bakery"}.Contains(type);
        string roof=stone?"52605e":civic?"88573e":util?"726b48":"945f42";
        string dark=stone?"344440":civic?"583e32":util?"484a34":"654231";
        string light=stone?"76827a":civic?"b17e54":util?"9a9060":"bc8557";
        float rise=stage==3?BuildingRise(b):0; y-=rise;h+=rise;
        float e=y+h*(type=="warehouse"?.40f:type=="house"?.43f:.48f),baseY=y+h-2;
        Tile(x+2,e,w-4,baseY-e,stone?"aaa48e":"c4a982");
        Tile(x+2,baseY-3,w-4,3,stone?"77786a":"867052");
        Tile(x+w-8,e,6,baseY-e,stone?"858577":"a18661");
        if(stone)
        {
            for(int row=0;e+row*5<baseY-2;row++){float yy=e+row*5;Stroke(x+2,yy,x+w-2,yy,"878777");
                for(float xx=x+5+(row%2)*4;xx<x+w-3;xx+=9)Tile(xx,yy,1,4,"858373");}
        }
        else
        {
            for(float xx=x+3;xx<x+w-3;xx+=13){Tile(xx,e,2,baseY-e,"68503b");Tile(xx,e,1,baseY-e,"9d7951");}
            Tile(x+2,e+9,w-4,2,"78583e");
        }
        if(stage<3)
        {
            Tile(x+2,y+2,w-4,e-y-2,"84765a");
            for(float xx=x+4;xx<x+w-2;xx+=9){Tile(xx,y+2,2,h-4,"654b34");Stroke(xx,y+3,Math.Min(xx+7,x+w-3),e,"b09463");}
            return;
        }
        Shape(roof,new Vector2(x+1,e),new Vector2(x+10,y+2),new Vector2(x+w-10,y+2),new Vector2(x+w-1,e));
        Shape(dark,new Vector2(x+w*.60f,y+2),new Vector2(x+w-10,y+2),new Vector2(x+w-1,e),new Vector2(x+w*.72f,e));
        for(int j=4;j<e-y;j+=3)
        {
            float inset=Math.Max(1,10-9*j/(e-y));float yy=y+j;
            Stroke(x+inset,yy,x+w-inset,yy,dark,.65f);
            for(float xx=x+inset+2+(j%2)*2;xx<x+w*.60f-1;xx+=6)
                if(Grain((int)(xx+x),(int)(yy+y))%4!=0)Tile(xx,yy+1,3,1,light);
        }
        Tile(x+10,y+2,w-20,2,light);Tile(x+1,e-1,w-2,2,dark);
        bool lit=district.Phase>=2;
        for(float wy=e+4;wy+9<baseY-2;wy+=12){Window(x+8,wy,stone,lit);Window(x+w-14,wy,stone,lit);}
        float door=entranceX-4;Tile(door-2,baseY-13,12,13,stone?"7d7e71":"74523a");
        Tile(door,baseY-11,8,11,"44382c");Tile(door+1,baseY-10,6,10,"806044");Tile(door+2,baseY-10,1,9,"a78a58");Tile(door+6,baseY-5,1,1,"d9b477");
        Tile(door-3,baseY,14,2,"b9ab8b");
        if(type=="church")
        {
            Shape("394b45",new Vector2(x+w/2-9,y+8),new Vector2(x+w/2,y),new Vector2(x+w/2+9,y+8));
            Tile(x+w/2-5,y+8,10,12,"9b9b89");Tile(x+w/2-4,y+8,8,2,"c3bfaa");
            Tile(x+w/2-1,y+6,2,10,"514c3b");Tile(x+w/2-4,y+9,8,2,"514c3b");
        }
        else if(type=="castle"||type=="jail")
        {
            foreach(float xx in new[]{x+2,x+w-13}){Tile(xx,y+1,11,28,"939584");Tile(xx+2,y+6,7,3,"4f5c53");for(int k=0;k<11;k+=4)Tile(xx+k,y,2,3,"c3c0ac");}
        }
        else if(type=="market")
        {
            for(int i=0;i<8;i++)Tile(x+3+i*6,e-4,6,7,i%2==0?"c0ab78":"865b45");
        }
        else if(type=="forge"||type=="bakery")
        {
            Tile(x+w-17,y+2,6,14,"74685b");Tile(x+w-18,y+2,8,2,"b3a08a");
        }
        else if(type=="warehouse")
        {
            Tile(entranceX-9,baseY-15,18,15,"5b4938");for(int k=-7;k<8;k+=3)Tile(entranceX+k,baseY-13,1,12,"8e7351");
        }
        else if(civic)
        {
            Tile(x+w/2-6,e+2,12,3,"435d55");Tile(x+w/2-2,e+2,4,1,"d5c28e");
        }
        if(rise>7){Tile(x+2,baseY-17,w-4,2,stone?"77786a":"765940");Tile(x+3,baseY-16,w-6,1,stone?"c3bda5":"a68b66");}
        // Entrance remains aligned with the authoritative approach.
    }
    void Interior()
    {
        float w=district.Width,h=district.Height;
        Tile(0,0,w,h,"645744");
        for(int y=4;y<h-3;y+=6)for(int x=4;x<w-4;x+=18)
        {
            int v=Grain(x,y,9)%3;
            int shift=(y/6%2)*9;float xx=x-shift;float left=Math.Max(4,xx),right=Math.Min(w-4,xx+17);if(right>left){Tile(left,y,right-left,5,v==0?"70604c":v==1?"75634d":"7b6953");Tile(left,y,right-left,.5f,"8b775e");for(int k=0;k<3;k++){float grain=left+2+k*5;if(grain+2<right)Tile(grain,y+2+(k%2),2,.5f,"655643");}}
        }
        Tile(0,0,w,3,"36352d");Tile(3,3,w-6,9,"4b453a");Tile(3,11,w-6,1,"a18b68");Tile(0,0,3,h,"36352d");Tile(w-3,0,3,h,"36352d");
        Tile(0,h-3,w,3,"36352d");Tile(w/2-7,h-3,14,3,"c3ad7d");
        foreach(var s in district.Stations)
        {
            float x=s.Position.X,y=s.Position.Y,sw=s.Width,sh=s.Height;
            Tile(x,y,sw,sh,"403a30");Tile(x+2,y+sh-5,sw-4,3,"514334");
            bool metal=s.Kind=="anvil"||s.Kind=="oven"||s.Kind=="altar";
            Tile(x+2,y+2,sw-4,sh-5,metal?"888b80":"9c7951");
            Tile(x+2,y+2,sw-4,2,metal?"b0b4a1":"bc9b70");
            if(s.Kind=="bed"){Tile(x+5,y+5,sw-10,sh-11,"777e69");Tile(x+6,y+5,10,sh-11,"c9c1a8");}
            else if(s.Kind=="shelf"||s.Kind=="rack"){for(int i=6;i<sw-4;i+=5)Tile(x+i,y+5,3,sh-12,i%3==0?"ac8e58":"58655b");}
            else if(s.Kind=="oven"){Tile(x+sw*.3f,y+6,sw*.4f,sh-11,"4c3b2c");Tile(x+sw*.4f,y+sh-8,sw*.2f,3,"b77a48");}
            else if(s.Kind=="anvil"){Tile(x+sw*.25f,y+7,sw*.5f,6,"424b4c");Tile(x+sw*.4f,y+13,sw*.2f,7,"555d5b");}
            else {Tile(x+7,y+6,sw*.22f,sh*.35f,"c2b08b");for(int k=0;k<3;k++)Tile(x+9,y+8+k*2,sw*.15f,.6f,"77654c");Tile(x+sw*.65f,y+8,5,6,"554b37");Tile(x+sw*.65f+1,y+9,3,2,"b29b68");Tile(x+3,y+sh-4,3,3,"725336");Tile(x+sw-6,y+sh-4,3,3,"725336");}
            var p=At(P(s.Approach));DrawArc(p,3*zoom,0,Mathf.Tau,20,C("c7b18b"),1);
        }
    }
    void DrawSettlement()
    {
        if(district.Indoor)Interior();else
        {
            Ground(district.Width,district.Height);
            foreach(var b in district.Buildings)BuildingShadow(b);
        }
        var hp=VisualHero??P(district.Hero);
        var actors=district.Residents.Select(p=>(Point:P(p.Position),Hero:false,Job:p.Job,Id:p.Id,Role:p.Role)).Append((Point:hp,Hero:true,Job:"hero",Id:"hero",Role:"adult")).OrderBy(p=>p.Point.Y);
        var ordered=actors.ToArray();int actorIndex=0;
        void Person((Vector2 Point,bool Hero,string Job,string Id,string Role) a)
        {
            var p=At(a.Point);float r=Math.Max(2,zoom*2);
            DrawSetTransform(p+new Vector2(0,1),0,new Vector2(1,.45f));DrawCircle(Vector2.Zero,r,C("36392e"));DrawSetTransform(Vector2.Zero,0,Vector2.One);
            DrawCitizen(p,a.Job,a.Id,a.Role,a.Hero,a.Hero&&VisualHero.HasValue,a.Hero?district.HeroWeapon:null,a.Hero?district.HeroArmor:null);
        }
        if(!district.Indoor){foreach(var b in district.Buildings.OrderBy(b=>b.Position.Y+b.Height)){while(actorIndex<ordered.Length&&ordered[actorIndex].Point.Y<b.Position.Y+b.Height)Person(ordered[actorIndex++]);Building(b);} }
        while(actorIndex<ordered.Length)Person(ordered[actorIndex++]);
        if(!district.Indoor&&district.Phase>=2)
        {
            DrawEvening();
        }
        if(!district.Indoor)
        {
            var near=district.Buildings.OrderBy(b=>hp.DistanceTo(P(b.Entrance))).FirstOrDefault();
            if(near!=null&&hp.DistanceTo(P(near.Entrance))<=9)
            {
                var label=near.Label??"";var p=At(P(near.Entrance));
                var extent=ThemeDB.FallbackFont.GetStringSize(label,HorizontalAlignment.Left,-1,12);
                var loc=new Vector2(Math.Clamp(p.X-extent.X/2,4,Math.Max(4,Size.X-extent.X-8)),Math.Clamp(p.Y+17,16,Math.Max(16,Size.Y-4)));
                DrawRect(new Rect2(loc-new Vector2(4,13),extent+new Vector2(8,3)),new Color(.12f,.14f,.12f,.9f));TextAt(loc,label,12);
            }
        }
    }
}
