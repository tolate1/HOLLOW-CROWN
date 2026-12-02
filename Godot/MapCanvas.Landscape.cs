using Godot;
using System;
using System.Linq;
using HollowCrown.Client;

// Deterministic generated landscape; cache is bounded to the current district.
public partial class MapCanvas
{
    const int TerrainPad=96;
    ImageTexture terrainTexture;
    string terrainKey="";
    int terrainBuilds;
    public int TerrainBuilds=>terrainBuilds;
    static float Smooth(float t)=>t*t*(3-2*t);
    static float Field(float x,float y,int cell,int salt)
    {
        int ix=(int)MathF.Floor(x/cell),iy=(int)MathF.Floor(y/cell);
        float fx=Smooth(x/cell-ix),fy=Smooth(y/cell-iy);
        float V(int a,int b)=>(Grain(a,b,salt)%10001)/10000f;
        return Mathf.Lerp(Mathf.Lerp(V(ix,iy),V(ix+1,iy),fx),Mathf.Lerp(V(ix,iy+1),V(ix+1,iy+1),fx),fy);
    }
    int LandSalt()
    {
        int n=17;unchecked{foreach(char c in (district.WorldSeed??"")+":"+(district.SettlementId??""))n=n*31+c;}return n;
    }
    void DrawLandscape(float w,float h)
    {
        int salt=LandSalt();
        int iw=(int)MathF.Ceiling(w)+TerrainPad*2,ih=(int)MathF.Ceiling(h)+TerrainPad*2;
        string key=district.WorldSeed+":"+district.SettlementId+":"+district.SettlementType+":"+iw+":"+ih;
        if(terrainTexture==null||key!=terrainKey)
        {
            var pixels=new byte[iw*ih*3];
            bool rural=district.SettlementType=="деревня",capital=district.SettlementType=="столица";
            for(int j=0;j<ih;j++)for(int i=0;i<iw;i++)
            {
                int x=i-TerrainPad,y=j-TerrainPad;
                float coarse=Field(x,y,56,salt),mid=Field(x,y,17,salt+7),detail=Field(x,y,5,salt+19);
                float moss=Smooth(Math.Clamp((coarse*.58f+mid*.28f+detail*.14f-.28f)*2.1f,0,1));
                float outskirts=Math.Clamp(Math.Max(Math.Max(-x,x-w),Math.Max(-y,y-h))/26,0,1);
                moss=Mathf.Lerp(moss,.82f,outskirts*.7f);
                float shade=(detail-.5f)*9+(Grain(x,y,salt+47)%7-3)*.8f;
                float rr=Mathf.Lerp(capital?114:rural?101:109,62,moss)+shade;
                float gg=Mathf.Lerp(capital?106:rural?99:102,83,moss)+shade;
                float bb=Mathf.Lerp(capital?80:rural?66:76,50,moss)+shade;
                float fringe=(Field(x,y,25,salt+91)-.5f)*10;
                int p=(j*iw+i)*3;pixels[p]=(byte)Math.Clamp(rr+fringe,0,255);pixels[p+1]=(byte)Math.Clamp(gg+fringe,0,255);pixels[p+2]=(byte)Math.Clamp(bb+fringe,0,255);
            }
            terrainTexture=ImageTexture.CreateFromImage(Image.CreateFromData(iw,ih,false,Image.Format.Rgb8,pixels));
            terrainKey=key;terrainBuilds++;
        }
        DrawTextureRect(terrainTexture,Rect(-TerrainPad,-TerrainPad,iw,ih),false);
        // Woodland clusters at varying distances from the playable boundary.
        // No trunk is placed on a walkable coordinate or on an extended street entrance.
        var trees=new System.Collections.Generic.List<(float X,float Y,float R,int V)>();
        for(int gy=-82;gy<h+82;gy+=17)for(int gx=-82;gx<w+82;gx+=17)
        {
            int v=Grain(gx,gy,salt),radius=6+v%7;
            float x=gx+(v%13)-6,y=gy+((v/13)%13)-6;
            if(x>-radius-5&&x<w+radius+5&&y>-radius-5&&y<h+radius+5)continue;
            if(Field(x,y,48,salt+109)<.49f||v%5==0)continue;
            if(district.Streets.Any(r=>r.Points.Any(p=>(P(p)-new Vector2(x,y)).Length()<radius+10)))continue;
            trees.Add((x,y,radius,v));
        }
        foreach(var t in trees.OrderBy(t=>t.Y))Tree(t.X,t.Y,t.R,t.V);
    }
    void Tree(float x,float y,float r,int variant)
    {
        var p=At(new Vector2(x+3,y+1));DrawSetTransform(p,0,new Vector2(1,.48f));DrawCircle(Vector2.Zero,r*zoom,C("3c4834"));DrawSetTransform(Vector2.Zero,0,Vector2.One);
        Tile(x-1,y-r*.55f,2,r*.65f,"68543b");
        float cy=y-r*.8f;
        // Irregular overlapping crowns with one coherent light direction.
        Shape("344c35",new Vector2(x-r,cy+3),new Vector2(x-r*.85f,cy-r*.4f),new Vector2(x-r*.35f,cy-r),new Vector2(x+r*.26f,cy-r*.92f),new Vector2(x+r*.8f,cy-r*.45f),new Vector2(x+r,cy+.2f*r),new Vector2(x+r*.45f,cy+r*.6f),new Vector2(x-r*.25f,cy+r*.72f));
        Shape(variant%2==0?"546b41":"596c43",new Vector2(x-r*.85f,cy),new Vector2(x-r*.62f,cy-r*.55f),new Vector2(x-r*.18f,cy-r*.87f),new Vector2(x+r*.48f,cy-r*.52f),new Vector2(x+r*.45f,cy+r*.06f),new Vector2(x-r*.27f,cy+r*.37f));
        Shape(variant%3==0?"839061":"738253",new Vector2(x-r*.67f,cy-r*.17f),new Vector2(x-r*.4f,cy-r*.59f),new Vector2(x+r*.08f,cy-r*.72f),new Vector2(x+r*.27f,cy-r*.3f),new Vector2(x-r*.1f,cy+r*.02f));
        for(int i=0;i<5;i++){int n=Grain(variant,i,5);float xx=x-r*.5f+(n%10)*r*.085f,yy=cy-r*.6f+((n/10)%7)*r*.09f;Tile(xx,yy,r*.16f,r*.10f,"84905d");}
    }
    void GroundWear()
    {
        // Vary ground at active doorways without changing collision or adding artificial residents.
        foreach(var b in district.Buildings)
        {
            float x=b.Entrance.X,y=b.Position.Y+b.Height,len=Math.Max(0,b.Entrance.Y-y);
            if(len<1)continue;
            Shape("82775b",new Vector2(x-8,y),new Vector2(x+7,y),new Vector2(x+5,y+len),new Vector2(x-4,y+len));
            for(int i=1;i<len;i+=3){int v=Grain((int)x,(int)y+i,16);Tile(x-4+v%6,y+i,2,1,v%2==0?"a79a79":"69644d");}
        }
    }
}
