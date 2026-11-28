#ifndef DRAWINGSESSION_H
#define DRAWINGSESSION_H

#include "../../context/SymmetryContext/SymmetryContext.h"
#include "../../graphics/Pixel/Pixel.h"
#include "../../objects/preview/Preview.h"
#include "../../objects/DirtyManager/DirtyManager.h"
#include "../../objects/layer/Layers.h"
#include "../../objects/CanvasSettings/CanvasSettings.h"
#include <array>
#include <memory>

enum PIXEL_WRITER{
    OVERWRITER = 0,
    MASCARA = 1,
    ERASER = 2,
    ALPHA_BLEND = 3,
    LOCK_ALPHA = 4,
    NORMAL = 5
};


class IPixelWriter{
public:
    IPixelWriter() = default;
    ~IPixelWriter() = default;
    virtual void     plot(Preview* drawing, int& x, int& y, const Color& color) = 0;
};


struct DrawingSettings {

};
class DrawingSession {
    private:
    Preview* _preview = nullptr;
    DirtyManager* _dirtyManager = nullptr;
    SymmetryContext* _symmetryContext = nullptr;
    CanvasSettings* _canvasSettings = nullptr;

    public:
    DrawingSession(Preview* preview, DirtyManager* dirtyManager, SymmetryContext* symmetryContext, CanvasSettings* canvasSettings);
    void begin(Layer* layer);
    void commit();
    void clear();

    vector<Pixel> putPixel(int x, int y, const Color& color, IPixelWriter* pixelWriter, ISurface* mask = nullptr, bool enableMirror = false);

    Color getModifiedPixel(int x, int y);
    Color getOriginalPixel(int x, int y);
    bool isModified(int x, int y);
    
    Point tiling(int& x, int& y);

};
class Eraser : public IPixelWriter{
private:
public:
    Eraser();
    void plot(Preview* drawing, int& x, int& y, const Color& color) override;
};

class PreserveAlpha : public IPixelWriter{
private:
public:
    PreserveAlpha();
    void plot(Preview* drawing, int& x, int& y, const Color& color) override;
};

class Mask : public IPixelWriter{
private:
public:
    Mask();
    void plot(Preview* drawing, int& x, int& y, const Color& color) override;
};
class Normal : public IPixelWriter{
private:
public:
    Normal();
    void plot(Preview* drawing, int& x, int& y, const Color& color) override;
};
class Overwriter : public IPixelWriter{
private:
public:
    Overwriter();
    void plot(Preview* drawing, int& x, int& y, const Color& color) override;
};

class WriteMode {
public:
    static Eraser eraser;
    static Normal normal;
    static PreserveAlpha alpha;
    static Mask mask;
    static Overwriter overwriter;
};

#endif