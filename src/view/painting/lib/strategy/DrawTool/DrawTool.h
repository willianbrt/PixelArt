#ifndef DRAWTOOL_H
#define DRAWTOOL_H

#include "../../context/DrawingContext/DrawingContext.h"
#include "../../context/ToolRuntimeContext/ToolRuntimeContext.h"

#include "../../rasterize/StampRasterize/StampRasterize.h"
#include "../../interfaces/IDraw/IDraw.h"

class DrawTool {
protected:
    vector<Pixel> _latestModifications;
private:
    DrawingContext* _drawingContext = nullptr;

public:
    DrawTool(DrawingContext* context);

    void shape(const int& x, const int& y, const ToolRuntimeContext& toolRuntimeContext);
    void pattern(const int& x, const int& y, const ToolRuntimeContext& toolRuntimeContext);
};
#endif