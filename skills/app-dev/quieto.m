// Mede o que um processo de teste do Mac toca ou mostra, sem tocar nem mostrar. Uso: testes-silenciosos.md, "Medir".
#import <AppKit/AppKit.h>
#import <AudioToolbox/AudioToolbox.h>
#import <objc/runtime.h>
#include <execinfo.h>
static void note(const char *what) {
  void *f[40]; int n = backtrace(f, 40); char **s = backtrace_symbols(f, n);
  fprintf(stderr, "QUIETO %s\n", what);
  for (int i = 2; i < n && i < 26; i++) fprintf(stderr, "Q  %s\n", s[i]);
  free(s);
}
static void a1(SystemSoundID i) { note("som"); }
static void a2(SystemSoundID i, void (^b)(void)) { note("som"); if (b) b(); }
#define R(o) r_##o
#define r_AudioServicesPlayAlertSound a1
#define r_AudioServicesPlaySystemSound a1
#define r_AudioServicesPlayAlertSoundWithCompletion a2
#define r_AudioServicesPlaySystemSoundWithCompletion a2
#define I(n, o) __attribute__((used, section("__DATA,__interpose"))) static struct { const void *a, *b; } n = { (const void *)R(o), (const void *)o }
I(i1, AudioServicesPlayAlertSound);
I(i2, AudioServicesPlaySystemSound);
I(i3, AudioServicesPlayAlertSoundWithCompletion);
I(i4, AudioServicesPlaySystemSoundWithCompletion);
static void (*order)(id, SEL, NSInteger, NSInteger);
static void order2(NSWindow *w, SEL s, NSInteger m, NSInteger o) {
  if (m != 0 && w.alphaValue > 0) { char b[300]; snprintf(b, 300, "janela %s '%s'", class_getName(object_getClass(w)), w.title.UTF8String); note(b); w.alphaValue = 0; }
  order(w, s, m, o);
}
static BOOL pop(NSMenu *m, SEL s, id i, NSPoint p, id v) { char b[300]; snprintf(b, 300, "menu '%s'", m.itemArray.firstObject.title.UTF8String); note(b); return NO; }
__attribute__((constructor)) static void go(void) {
  method_setImplementation(class_getInstanceMethod(NSMenu.class, @selector(popUpMenuPositioningItem:atLocation:inView:)), (IMP)pop);
  Method m = class_getInstanceMethod(NSWindow.class, @selector(orderWindow:relativeTo:));
  order = (void *)method_setImplementation(m, (IMP)order2);
}
