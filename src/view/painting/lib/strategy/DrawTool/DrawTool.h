#ifndef DRAWTOOL_H
#define DRAWTOOL_H

#include "../../context/DrawingContext/DrawingContext.h"
#include "../../context/ToolRuntimeContext/ToolRuntimeContext.h"

#include "../../rasterize/StampRasterize/StampRasterize.h"
#include "../../interfaces/IDraw/IDraw.h"

class IFill {
    virtual void fill(const int& x, const int& y, const DrawingSession& drawingSession) = 0;
};
class PatternFill : IFill {
    void fill(const int& x, const int& y, const DrawingSession& drawingSession) override;
};
class SolidFill : IFill {
    void fill(const int& x, const int& y, const DrawingSession& drawingSession) override;
};
class GradientFill : IFill {
    void fill(const int& x, const int& y, const DrawingSession& drawingSession) override;
};


class DrawTool {
protected:
    vector<Pixel> _latestModifications;
private:
    DrawingContext* _drawingContext = nullptr;

public:
    DrawTool(DrawingContext* context);

    void shape(const int& x, const int& y, const ToolRuntimeContext& toolRuntimeContext);
    void fill(const int& x, const int& y, const ToolRuntimeContext& toolRuntimeContext);
};
#endif