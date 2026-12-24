// Export only outlines actually used by the offline signatures and English oath.
#import <Foundation/Foundation.h>
#import <CoreText/CoreText.h>
static void append(void *target,const CGPathElement *e){
 NSMutableString *d=(__bridge NSMutableString *)target;
 [d appendFormat:@"%c","MLQCZ"[e->type]];
 for(int j=0;j<"11230"[e->type]-'0';j++){
   CGPoint p=e->points[j];
   [d appendFormat:@"%.0f %.0f ",p.x,220-p.y];
 }
}
int main(int argc,char **argv){@autoreleasepool{
 CGDataProviderRef source=CGDataProviderCreateWithFilename(argv[1]);
 CGFontRef font=CGFontCreateWithDataProvider(source);
 CTFontRef ct=CTFontCreateWithGraphicsFont(font,256,NULL,NULL);
 NSString *names=@(argv[2]);
 NSMutableDictionary *out=[NSMutableDictionary dictionary], *advance=[NSMutableDictionary dictionary];
 out[@"advance"]=advance;
 for(int i=0;i<names.length;i++){
   NSString *k=[names substringWithRange:NSMakeRange(i,1)];
   if(out[k])continue; if([k isEqualToString:@"·"]){out[k]=@"M52 120a14 14 0 1 0 28 0a14 14 0 1 0 -28 0";continue;}
   UniChar c=[names characterAtIndex:i];CGGlyph g;
   if(!CTFontGetGlyphsForCharacters(ct,&c,&g,1)){NSLog(@"Missing %@",k);return 1;}
   if(c<128){
     CGSize size;
     CTFontGetAdvancesForGlyphs(ct,kCTFontOrientationHorizontal,&g,&size,1);
     advance[k]=@(lround(size.width));
   }
   CGPathRef p=CTFontCreatePathForGlyph(ct,g,NULL);
   NSMutableString *d=[NSMutableString string];
   CGPathApply(p,(__bridge void *)d,append);
   CGPathRelease(p);
   out[k]=d;
 }
 NSData *json=[NSJSONSerialization dataWithJSONObject:out options:NSJSONWritingSortedKeys error:nil];
 fwrite(json.bytes,1,json.length,stdout);
 CFRelease(ct);CGFontRelease(font);CGDataProviderRelease(source);
}}
