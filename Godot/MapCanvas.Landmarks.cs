using Godot;
using System;
using System.Linq;
using HollowCrown.Client;

// Elevated art is projected above the real ground footprint. Collision and approach points are unchanged.
public partial class MapCanvas
{
    float BuildingRise(BuildingFrame b)
    {
        if((b.Stage??3)!=3||b.Type=="market"||b.Type=="farm"||b.Type=="sanitation")return 0;
        int level=Math.Clamp(b.Level,1,3);
        if(b.Type=="castle")return 24+level*2;
        if(b.Type=="church")return (district.SettlementType=="деревня"?10:district.SettlementType=="столица"?23:18)+level*2;
        if(b.Type=="hall")return 12+level*3;
        if(b.Type=="elder")return 3;
        if(b.Type=="jail"||b.Type=="mint"||b.Type=="court")return 8+level*2;
        if(b.Type=="guild"||b.Type=="inn"||b.Type=="library"||b.Type=="academy")return 8+level*2;
        if(b.Type=="house"||b.Type=="residence")return 2+level*3;
        return 2;
    }
    void DrawTerrainPatches(float w,float h)
    {
        // Low-frequency soil variations rather than evenly distributed confetti.
        for(int y=0;y<h;y+=8)for(int x=0;x<w;x+=8)
        {
            float n=Mathf.Sin(x*.034f+y*.019f)+.6f*Mathf.Cos(y*.053f-x*.021f)+.3f*Mathf.Sin(x*.077f+y*.061f);
            if(n>.75f)DrawRect(Rect(x,y,Math.Min(8,w-x),Math.Min(8,h-y)),new Color(.53f,.49f,.31f,Math.Min(.13f,n*.055f)));
            else if(n<-.6f)DrawRect(Rect(x,y,Math.Min(8,w-x),Math.Min(8,h-y)),new Color(.15f,.23f,.13f,Math.Min(.16f,-n*.065f)));
        }
    }
    void BuildingShadow(BuildingFrame b)
    {
        if((b.Stage??3)!=3||b.Type=="market"||b.Type=="farm"||b.Type=="sanitation")return;
        float x=b.Position.X,y=b.Position.Y,w=b.Width,h=b.Height;
        float shift=6+BuildingRise(b)*.50f,dy=3+BuildingRise(b)*.24f;
        if(district.Phase==2){shift*=1.5f;dy*=1.4f;}
        if(district.Phase==3){shift=3;dy=2;}
        var pts=new[]{new Vector2(x+2,y+h*.32f),new Vector2(x+w-2,y+h*.32f),new Vector2(x+w+shift,y+h*.32f+dy),new Vector2(x+w+shift,y+h+dy),new Vector2(x+shift,y+h+dy),new Vector2(x+2,y+h)};
        DrawColoredPolygon(pts.Select(At).ToArray(),new Color(.11f,.13f,.10f,district.Phase==3?.16f:.20f));
        var core=pts.Select(p=>new Vector2(p.X>x+w?p.X-shift*.24f:p.X,p.Y>y+h?p.Y-dy*.25f:p.Y)).ToArray();
        DrawColoredPolygon(core.Select(At).ToArray(),new Color(.11f,.13f,.10f,.13f));
    }
    void Masonry(float x,float y,float w,float h,string face,string shade,string edge)
    {
        Tile(x,y,w,h,face);Tile(x+w-4,y,4,h,shade);Tile(x,y,1,h,edge);
        for(int j=0;j<h-1;j+=4)
        {
            Tile(x+1,y+j,w-5,.65f,shade);
            for(float i=2+(j/4%2)*3;i<w-5;i+=7)
            {
                Tile(x+i,y+j,0.65f,Math.Min(4,h-j),shade);
                if(Grain((int)(x+i),(int)(y+j),17)%3==0)Tile(x+i+1,y+j+1,3,.65f,edge);
            }
        }
        Tile(x,y+h-2,w,2,shade);
    }
    void ArchedWindow(float x,float y,float w,float h,bool lit)
    {
        Shape("535b54",new Vector2(x,y+h),new Vector2(x,y+3),new Vector2(x+w/2,y),new Vector2(x+w,y+3),new Vector2(x+w,y+h));
        Tile(x+1,y+4,w-2,h-4,lit?"bda16b":"344640");Tile(x+w/2-.5f,y+4,1,h-4,"696c5b");Tile(x+1,y+h-1,w-2,1,"b0aa91");
    }
    void Battlements(float x,float y,float w)
    {
        Tile(x,y+3,w,4,"939688");Tile(x,y+3,w,1,"c2c0a9");
        for(float k=0;k<w;k+=6){float kw=Math.Min(3,w-k);Tile(x+k,y,kw,4,"b1b19b");Tile(x+k,y,kw,1,"d4cbb2");Tile(x+k+kw-1,y+1,1,3,"777d70");}
    }
    bool DrawLandmark(BuildingFrame b)
    {
        if(b.Type!="castle"&&b.Type!="church"&&b.Type!="hall")return false;
        float x=b.Position.X,y=b.Position.Y,w=b.Width,h=b.Height,baseY=y+h-2,c=b.Entrance.X;
        bool lit=district.Phase>=2;float rise=BuildingRise(b);
        if(b.Type=="castle")
        {
            float tw=Math.Min(17,w*.27f),top=y-rise;
            // Keep behind two projecting gate towers and low curtain wall.
            float keepX=x+tw*.74f,keepW=w-tw*1.48f,keepBottom=baseY-12;
            Masonry(keepX,top+9,keepW,keepBottom-top-9,"a6a18b","777f72","c7c1aa");
            Battlements(keepX-1,top+3,keepW+2);
            Tile(keepX+3,top+10,keepW-6,2,"c0b9a1");
            for(float yy=top+17;yy<keepBottom-8;yy+=13){ArchedWindow(keepX+4,yy,5,8,lit);ArchedWindow(keepX+keepW-9,yy,5,8,lit);}
            Masonry(x+2,baseY-23,w-4,23,"969989","626e64","c2bca5");Battlements(x+1,baseY-27,w-2);
            foreach(float tx in new[]{x,x+w-tw})
            {
                float ty=y-rise*.53f+2;
                Masonry(tx,ty+6,tw,baseY-ty-6,"a9a995","737d70","d0c8b0");Battlements(tx-1,ty,tw+2);
                for(float yy=ty+12;yy<baseY-10;yy+=13)ArchedWindow(tx+tw*.5f-2,yy,4,8,lit);
                Tile(tx,baseY-6,tw,2,"c0b89f");
            }
            Shape("414943",new Vector2(c-9,baseY),new Vector2(c-9,baseY-12),new Vector2(c,baseY-20),new Vector2(c+9,baseY-12),new Vector2(c+9,baseY));
            Tile(c-6,baseY-12,12,12,"66503b");for(int i=-5;i<6;i+=3)Tile(c+i,baseY-12,1,12,"99815b");
            Tile(c-2,baseY-8,4,2,"b8a077");Tile(c-10,baseY,20,2,"c4b99e");
            // Royal banner on the keep, distinct from the gatehouse.
            Tile(c-3,top+12,6,14,"705744");Tile(c-2,top+13,4,12,"8e7150");Tile(c-1,top+16,2,5,"c3ad70");
            return true;
        }
        if(b.Type=="church")
        {
            float naveY=y-3,naveE=y+h*.39f,naveX=x+5,naveW=w-10;
            Masonry(naveX,naveE,naveW,baseY-naveE,"b0ab93","797e70","d3c8ad");
            Shape("53615d",new Vector2(x+2,naveE),new Vector2(x+12,naveY),new Vector2(x+w-12,naveY),new Vector2(x+w-2,naveE));
            Shape("374c46",new Vector2(x+w*.6f,naveY),new Vector2(x+w-12,naveY),new Vector2(x+w-2,naveE),new Vector2(x+w*.73f,naveE));
            for(float yy=naveY+4;yy<naveE;yy+=4)Stroke(x+10,yy,x+w-10,yy,"3f5149",.7f);
            for(float xx=x+8;xx<x+w-9;xx+=10){if(Math.Abs(xx-c)>10)ArchedWindow(xx,naveE+5,5,12,lit);}
            float towerW=Math.Min(district.SettlementType=="деревня"?14:19,w*.34f),tx=c-towerW/2,ty=y-rise+9;
            Masonry(tx,ty+10,towerW,baseY-ty-10,"b8b39c","81897a","dbcfb3");
            Shape("344c47",new Vector2(tx-3,ty+11),new Vector2(c,ty-10),new Vector2(tx+towerW+3,ty+11));
            Shape("748278",new Vector2(tx-3,ty+11),new Vector2(c,ty-10),new Vector2(c-1,ty+11));
            Tile(c-.6f,ty-15,1.2f,8,"b7a16e");Tile(c-3,ty-13,6,1.2f,"b7a16e");
            ArchedWindow(c-4,ty+15,8,12,lit);Tile(c-5,ty+30,10,2,"949b86");
            Shape("4b5247",new Vector2(c-6,baseY),new Vector2(c-6,baseY-11),new Vector2(c,baseY-17),new Vector2(c+6,baseY-11),new Vector2(c+6,baseY));
            Tile(c-4,baseY-10,8,10,"71563d");Tile(c-6,baseY,12,2,"cbc3a9");return true;
        }
        // Guild-like civic hall: two floors, projecting gable, raised entry.
        float roofY=y-rise,wallY=y+h*.24f,ww=w-6;
        Tile(x+3,wallY,ww,baseY-wallY,"b7a181");Tile(x+w-7,wallY,4,baseY-wallY,"80674e");
        MaterialRoof(x,roofY,w,wallY-roofY,"79533e","513d32","b08a62");
        MaterialStone(x+3,baseY-16,ww,16,"a59b82","77796a","c7bca0");
        for(float xx=x+4;xx<x+w-4;xx+=12){Tile(xx,wallY,1.7f,baseY-wallY-16,"64503b");Tile(xx+.3f,wallY,.5f,baseY-wallY-16,"a58a61");}
        Tile(x+3,wallY+1,ww,1.5f,"6d523b");
        Tile(x+3,wallY+13,ww,2,"66503b");Tile(x+3,baseY-4,ww,3,"75634a");
        foreach(float wx in new[]{x+7,x+w-14}){Window(wx,wallY+3,false,lit);Window(wx,baseY-15,false,lit);}
        Shape("9d896a",new Vector2(c-12,wallY+1),new Vector2(c,roofY-1),new Vector2(c+12,wallY+1));
        Stroke(c-12,wallY+1,c,roofY-1,"594735",1.3f);Stroke(c,roofY-1,c+12,wallY+1,"594735",1.3f);
        Stroke(c,roofY+2,c,wallY,"71563f",1.3f);Stroke(c-7,wallY-10,c+7,wallY-10,"71563f",1);
        Window(c-2.5f,wallY-9,false,lit);
        Tile(c-7,baseY-17,14,17,"77705c");Tile(c-6,baseY-18,12,2,"c0b49a");PlankDoor(c,baseY,10,14);Tile(c-10,baseY,20,2,"bdb294");return true;
    }
    void DrawVacantPlot(BuildingFrame b)
    {
        float x=b.Position.X,y=b.Position.Y,w=b.Width,h=b.Height;
        int kind=Grain((int)x,(int)y,97)%3;
        // These are unused plots, not additional occupied homes or productive farms.
        Tile(x+1,y+1,w-2,h-2,kind==0?"716a50":kind==1?"686b4d":"777057");
        Tile(x+3,y+3,w-6,h-6,kind==0?"827258":kind==1?"626d4c":"81765b");
        for(int j=4;j<h-4;j+=3)for(int i=4;i<w-4;i+=4)
        {
            int v=Grain((int)x+i,(int)y+j,28)%7;
            if(v<2)Tile(x+i,y+j,2,1,kind==1?"859065":"9b8a69");
            else if(v==2)Tile(x+i,y+j,1,2,"585d43");
        }
        if(kind==0)
        {
            // Tilled but unplanted soil with irregular rows and worn footpath.
            for(int j=7;j<h-7;j+=6){float trim=2+Grain((int)x,j,4)%5;Tile(x+5+trim,y+j,w-12-trim,2,"6b5c45");Tile(x+5+trim,y+j+2,w-12-trim,1,"988568");}
            Tile(x+w*.48f,y+4,3,h-8,"958062");
        }
        else if(kind==1)
        {
            // Overgrown vacant plot; shrubs stay inside the already blocked footprint.
            if(w>34&&h>30)Tree(x+w*.48f,y+h*.63f,Math.Min(9,h*.20f),Grain((int)x,(int)y,19));
            for(int j=7;j<h-6;j+=10)for(int i=7;i<w-6;i+=11)
            {
                if(Grain((int)x+i,(int)y+j,7)%4==0)continue;
                float px=x+i,py=y+j;Tile(px-3,py,7,3,"495540");
                Shape("4f6344",new Vector2(px-4,py),new Vector2(px-3,py-4),new Vector2(px,py-6),new Vector2(px+4,py-3),new Vector2(px+5,py),new Vector2(px+1,py+2));
                Tile(px-2,py-4,3,2,"758459");Tile(px,py-2,3,1,"8a9364");
            }
        }
        else
        {
            // Former building site: scattered stones and worn chalk line, no false construction progress.
            for(int j=6;j<h-5;j+=7)for(int i=6;i<w-5;i+=8)
                if(Grain((int)x+i,(int)y+j,12)%4==0){Tile(x+i,y+j,4,2,"6d6a56");Tile(x+i,y+j,3,1,"a6a18a");}
            for(int i=5;i<w-5;i+=6)Tile(x+i,y+5,3,1,"b0a182");
        }
        // Ground-level boundary hints, not fence objects that would imply new collision.
        Tile(x+2,y+h-3,w-4,1,"a09474");Tile(x+2,y+2,1,h-4,"9c906f");
    }
    void DrawEvening()
    {
        bool night=district.Phase==3;
        DrawRect(Rect(-TerrainPad,-TerrainPad,district.Width+TerrainPad*2,district.Height+TerrainPad*2),night?new Color(.08f,.13f,.24f,.46f):new Color(.49f,.26f,.12f,.15f));
        if(!night)return;
        foreach(var b in district.Buildings)
        {
            if((b.Stage??3)!=3||b.Type=="farm"||b.Type=="sanitation"||b.Type=="market")continue;
            var p=At(new Vector2(b.Entrance.X,b.Position.Y+b.Height-4));
            for(int i=4;i>=1;i--)DrawCircle(p,(5+i*2)*zoom,new Color(.96f,.66f,.29f,.035f));
            DrawCircle(p+new Vector2(-4*zoom,-4*zoom),Math.Max(.9f,zoom),C("e6c58b"));
        }
    }
}
